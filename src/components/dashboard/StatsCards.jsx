import React, { useState, useEffect } from 'react';
import { fmtMoney, asDate } from '../../utils/money';
import { useAuth } from '../../contexts/AuthContext';
import { useCompanyId } from '../../hooks/useCompanyId';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FiClipboard, FiUsers, FiBarChart2, FiClock, FiDollarSign } from 'react-icons/fi';

const StatsCards = () => {
  const { userProfile, currentUser } = useAuth();
  const companyId = useCompanyId();
  const [stats, setStats] = useState({
    totalJobsToday: 0,
    activeTechnicians: 0,
    completedThisWeek: 0,
    onTimeRate: '--',
    revenueToday: 0,
    completedToday: 0,
    unpricedToday: 0,
    unpaidToday: 0,
    byTech: []
  });

  // Live tech count from subcollection
  useEffect(() => {
    if (!companyId) return;
    const techRef = collection(db, 'companies', companyId, 'technicians');
    const unsubscribe = onSnapshot(techRef, (snapshot) => {
      setStats(prev => ({ ...prev, activeTechnicians: snapshot.size }));
    });
    return () => unsubscribe();
  }, [currentUser?.uid]);

  // Job stats
  useEffect(() => {
    if (!companyId) return;
    const jobsRef = collection(db, 'companies', companyId, 'jobs');
    const jobsQuery = query(jobsRef);

    const unsubscribe = onSnapshot(jobsQuery, (snapshot) => {
      const jobs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfWeek = new Date(today);
      startOfWeek.setDate(startOfWeek.getDate() - today.getDay());

      const jobsToday = jobs.filter(job => {
        if (!job.createdAt) return false;
        const createdDate = job.createdAt.toDate ? job.createdAt.toDate() : new Date(job.createdAt);
        return createdDate >= today;
      }).length;

      const completedThisWeek = jobs.filter(job => {
        if (job.status !== 'completed' || !job.updatedAt) return false;
        const updatedDate = job.updatedAt.toDate ? job.updatedAt.toDate() : new Date(job.updatedAt);
        return updatedDate >= startOfWeek;
      }).length;

      const completedJobs = jobs.filter(job => job.status === 'completed' && job.scheduledDateTime);
      const onTimeJobs = completedJobs.filter(job => {
        const scheduledDate = new Date(job.scheduledDateTime);
        const completedDate = job.updatedAt?.toDate ? job.updatedAt.toDate() : new Date(job.updatedAt);
        const timeDiff = completedDate - scheduledDate;
        return timeDiff <= 2 * 60 * 60 * 1000;
      }).length;

      const onTimeRate = completedJobs.length > 0 
        ? Math.round((onTimeJobs / completedJobs.length) * 100) 
        : '--';

      // Today's revenue: final amounts on jobs completed since midnight.
      const doneToday = jobs.filter(job => {
        if (job.status !== 'completed') return false;
        const d = asDate(job.completedAt || job.updatedAt);
        return d && d >= today;
      });
      const revenueToday = doneToday.reduce((sum, j) => sum + (typeof j.finalPrice === 'number' ? j.finalPrice : 0), 0);
      const techTotals = {};
      doneToday.forEach(j => {
        if (typeof j.finalPrice !== 'number') return;
        const k = j.assignedToName || 'Unassigned';
        techTotals[k] = (techTotals[k] || 0) + j.finalPrice;
      });

      setStats(prev => ({
        ...prev,
        revenueToday,
        completedToday: doneToday.length,
        unpricedToday: doneToday.filter(j => typeof j.finalPrice !== 'number').length,
        unpaidToday: doneToday.filter(j => j.paymentStatus === 'unpaid').reduce((s, j) => s + (j.finalPrice || 0), 0),
        byTech: Object.entries(techTotals).sort((a, b) => b[1] - a[1]),
        totalJobsToday: jobsToday,
        completedThisWeek: completedThisWeek,
        onTimeRate: onTimeRate !== '--' ? `${onTimeRate}%` : '--'
      }));
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  return (
    <div className="mb-6">
    <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-6">
      <div className="rounded-lg shadow p-6 bg-gradient-to-br from-brand-navy to-brand-navyDark text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-blue-100">Today's Revenue</h3>
          <FiDollarSign className="h-5 w-5 text-brand-amber" />
        </div>
        <p className="text-3xl font-bold">{fmtMoney(stats.revenueToday)}</p>
        <p className="text-sm text-blue-100 mt-2">
          {stats.completedToday} job{stats.completedToday === 1 ? '' : 's'} completed today
          {stats.unpaidToday > 0 && <> · {fmtMoney(stats.unpaidToday)} unpaid</>}
        </p>
        {stats.unpricedToday > 0 && <p className="text-xs text-brand-amber mt-1">{stats.unpricedToday} completed without a price</p>}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-600">Total Jobs Today</h3>
          <FiClipboard className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.totalJobsToday}</p>
        <p className="text-sm text-gray-500 mt-2">Created today</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-600">Active Technicians</h3>
          <FiUsers className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.activeTechnicians}</p>
        <p className="text-sm text-gray-500 mt-2">Team members</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-600">Completed Jobs</h3>
          <FiBarChart2 className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.completedThisWeek}</p>
        <p className="text-sm text-gray-500 mt-2">This week</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-600">On-Time Rate</h3>
          <FiClock className="h-5 w-5 text-gray-400" />
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.onTimeRate}</p>
        <p className="text-sm text-gray-500 mt-2">
          {stats.onTimeRate === '--' ? 'Not enough data' : 'Completed on time'}
        </p>
      </div>
    </div>
    {stats.byTech.length > 0 && (
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-600">
        <span className="font-semibold text-gray-900">Today by technician:</span>
        {stats.byTech.map(([name, total]) => (
          <span key={name}>{name} <strong className="text-gray-900">{fmtMoney(total)}</strong></span>
        ))}
      </div>
    )}
    </div>
  );
};

export default StatsCards;
