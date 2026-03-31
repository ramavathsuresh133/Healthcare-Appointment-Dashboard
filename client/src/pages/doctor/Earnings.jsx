import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  DollarSign,
  TrendingUp,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Calendar,
  Download,
  CreditCard,
  PieChart,
  X,
  History,
  AlertCircle,
  Send,
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { supportService } from '../../services/supportService';

const DoctorEarnings = () => {
  const [showWithdrawModal, setShowWithdrawModal] = React.useState(false);
  const [withdrawAmount, setWithdrawAmount] = React.useState('');
  const [isStatementOpen, setIsStatementOpen] = React.useState(false);
  const [bankDetails, setBankDetails] = React.useState({
    bankName: '',
    accountNumber: '',
    accountHolder: '',
    routingNumber: ''
  });
  const [showBankModal, setShowBankModal] = React.useState(false);
  const [bankForm, setBankForm] = React.useState({ ...bankDetails });
  const [showSupportModal, setShowSupportModal] = React.useState(false);
  const [supportMessage, setSupportMessage] = React.useState('');
  const [supportSubject, setSupportSubject] = React.useState('Payout Inquiry');
  const [isSupportHistoryOpen, setIsSupportHistoryOpen] = React.useState(false);
  const [selectedTicket, setSelectedTicket] = React.useState(null);
  const [showTicketDetailModal, setShowTicketDetailModal] = React.useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['doctorEarnings'],
    queryFn: () => doctorService.getDoctorEarnings()
  });

  const { data: statementData, isLoading: statementLoading } = useQuery({
    queryKey: ['doctorStatement'],
    queryFn: () => doctorService.getEarningsStatement()
  });

  const { data: transactionsData, isLoading: txLoading } = useQuery({
    queryKey: ['completedAppointments'],
    queryFn: () => appointmentService.getAppointments({ status: 'completed' })
  });

  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['doctorProfile'],
    queryFn: () => doctorService.getDoctorProfile()
  });

  const { data: ticketsData, isLoading: ticketsLoading, refetch: refetchTickets } = useQuery({
    queryKey: ['mySupportTickets'],
    queryFn: () => supportService.getMyTickets(),
    enabled: isSupportHistoryOpen
  });

  // Since onSuccess is deprecated in v5, use useEffect or just sync data
  React.useEffect(() => {
    if (profileData?.data?.data?.bankDetails) {
      setBankDetails(profileData.data.data.bankDetails);
      setBankForm(profileData.data.data.bankDetails);
    }
  }, [profileData]);

  const earnings = data?.data?.data || { totalEarnings: 0, totalAppointments: 0, averagePerAppointment: 0, withdrawable: 0 };
  const completedApts = transactionsData?.data?.data || [];
  const statement = statementData?.data?.data || [];
  const tickets = ticketsData?.data?.data || [];

  const stats = [
    { label: 'Total Revenue', value: `$${earnings.totalEarnings || 0}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50', trend: '+12.5%', isUp: true },
    { label: 'Appointments', value: earnings.totalAppointments || completedApts.length, icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+5', isUp: true },
    { label: 'Avg. Per Consult', value: `$${earnings.averagePerAppointment || 0}`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+2%', isUp: true },
    { label: 'Withdrawable', value: `$${earnings.withdrawable || 0}`, icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'After 15% fee', isUp: true },
  ];

  const withdrawMutation = useMutation({
    mutationFn: (amount) => doctorService.requestWithdrawal({ amount: Number(amount), bankDetails }),
    onSuccess: () => {
      toast.success('Withdrawal request submitted!');
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      refetch();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    }
  });

  const bankUpdateMutation = useMutation({
    mutationFn: (newBankDetails) => doctorService.updateDoctorProfile({ bankDetails: newBankDetails }),
    onSuccess: () => {
      toast.success('Bank details updated!');
      setShowBankModal(false);
      setBankDetails(bankForm);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  });

  const supportMutation = useMutation({
    mutationFn: (ticketData) => supportService.createTicket(ticketData),
    onSuccess: () => {
      toast.success('Support message sent successfully!');
      setShowSupportModal(false);
      setSupportMessage('');
      setSupportSubject('Payout Inquiry');
      refetchTickets();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to send message');
    }
  });

  const handleWithdraw = (e) => {
    e.preventDefault();
    if (!withdrawAmount || Number(withdrawAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (Number(withdrawAmount) > Number(earnings.withdrawable)) {
      toast.error('Insufficient balance');
      return;
    }
    withdrawMutation.mutate(withdrawAmount);
  };

  const handleBankUpdate = (e) => {
    e.preventDefault();
    bankUpdateMutation.mutate(bankForm);
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) {
      toast.error('Please enter a message');
      return;
    }
    supportMutation.mutate({
      subject: supportSubject,
      message: supportMessage,
      type: 'billing'
    });
  };

  const downloadCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error('No data available to download');
      return;
    }

    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj =>
      Object.values(obj).map(val => `"${val}"`).join(',')
    );
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadReport = () => {
    const reportData = (isStatementOpen ? statement : completedApts).map(tx => {
      const isIncome = isStatementOpen ? tx.type === 'income' : true;
      return {
        Date: new Date(tx.date || tx.createdAt).toLocaleDateString(),
        Description: isStatementOpen ? tx.description : (tx.patientId?.name || 'Consultation'),
        Type: isIncome ? 'Income' : 'Withdrawal',
        Amount: isStatementOpen ? tx.amount : (tx.doctorId?.doctorProfile?.consultationFee || earnings.averagePerAppointment || 0),
        Status: tx.status || 'Completed'
      };
    });
    downloadCSV(reportData, `Earnings_Report_${new Date().toLocaleDateString()}`);
  };

  const handleDownloadReceipt = (tx) => {
    const isIncome = isStatementOpen ? tx.type === 'income' : true;
    const receiptData = [{
      Date: new Date(tx.date || tx.createdAt).toLocaleString(),
      ID: tx._id,
      Description: isStatementOpen ? tx.description : (tx.patientId?.name || 'Consultation'),
      Amount: isStatementOpen ? tx.amount : (tx.doctorId?.doctorProfile?.consultationFee || earnings.averagePerAppointment || 0),
      Status: tx.status || 'Completed'
    }];
    downloadCSV(receiptData, `Receipt_${tx._id}`);
  };

  // Build a simple mock bar chart using 12 months
  const mockBarData = [40, 65, 45, 90, 65, 75, 55, 85, 40, 95, 60, 80];
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-4 md:p-8 animate-in fade-in slide-in-from-left-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Earnings &amp; Revenue</h1>
              <p className="text-gray-500 mt-1">Track your income, payouts, and financial performance.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsSupportHistoryOpen(!isSupportHistoryOpen);
                  if (isStatementOpen) setIsStatementOpen(false);
                }}
                className={`px-6 py-3 border rounded-2xl font-bold transition shadow-sm flex items-center gap-2 ${isSupportHistoryOpen ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
              >
                <MessageSquare size={18} />
                {isSupportHistoryOpen ? 'Hide History' : 'Support Tickets'}
              </button>
              <button
                onClick={() => {
                  setIsStatementOpen(!isStatementOpen);
                  if (isSupportHistoryOpen) setIsSupportHistoryOpen(false);
                }}
                className={`px-6 py-3 border rounded-2xl font-bold transition shadow-sm flex items-center gap-2 ${isStatementOpen ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
              >
                {isStatementOpen ? <History size={18} /> : <Download size={18} />}
                {isStatementOpen ? 'Hide History' : 'Statement'}
              </button>
              {(isStatementOpen || isSupportHistoryOpen) && (
                <button
                  onClick={handleDownloadReport}
                  className="px-6 py-3 bg-white text-gray-600 border border-gray-200 rounded-2xl font-bold transition hover:bg-gray-50 flex items-center gap-2 shadow-sm"
                >
                  <Download size={18} />
                  Download CSV
                </button>
              )}
              <button
                onClick={() => setShowWithdrawModal(true)}
                className="px-8 py-3 bg-primary text-white rounded-2xl font-black hover:bg-primary/90 transition shadow-xl shadow-primary/20 flex items-center gap-2"
              >
                Withdraw Funds
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition">
                <div className="flex justify-between items-start mb-4">
                  <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                    <stat.icon size={24} />
                  </div>
                  {stat.trend !== 'N/A' && (
                    <div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-full ${stat.isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {stat.trend}
                    </div>
                  )}
                </div>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-3xl font-black text-gray-900 mt-1">{isLoading ? '...' : stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Chart + Transactions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Income Analysis Bar Chart */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <PieChart size={24} className="text-primary" />
                    Income Analysis
                  </h3>
                  <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
                    {['Weekly', 'Monthly', 'Yearly'].map(time => (
                      <button key={time} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-tight transition ${time === 'Monthly' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end justify-between gap-1 h-48">
                  {mockBarData.map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group/bar">
                      <div className="relative w-full">
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition shadow-xl pointer-events-none z-10 whitespace-nowrap">
                          ${h * 15}
                        </div>
                        <div
                          style={{ height: `${Math.max(h, 4)}%`, minHeight: '4px' }}
                          className="w-full rounded-t-lg transition-all duration-500 bg-primary/10 group-hover/bar:bg-primary group-hover/bar:shadow-lg group-hover/bar:shadow-primary/20"
                        />
                      </div>
                      <span className="text-[9px] font-black text-gray-400 uppercase">{months[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transaction List */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-xl font-black text-gray-900 tracking-tight">
                    {isSupportHistoryOpen ? 'Support Inquiries' : isStatementOpen ? 'Financial Statement' : 'Recent Income'}
                  </h3>
                  <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                    {isSupportHistoryOpen ? tickets.length : isStatementOpen ? statement.length : completedApts.length} records
                  </span>
                </div>
                <div className="divide-y divide-gray-50">
                  {isLoading || statementLoading || txLoading || ticketsLoading ? (
                    [1, 2, 3].map(i => (
                      <div key={i} className="h-16 bg-gray-50 animate-pulse m-4 rounded-2xl" />
                    ))
                  ) : isSupportHistoryOpen ? (
                    tickets.length > 0 ? (
                      tickets.map((ticket, i) => (
                        <div 
                          key={ticket._id || i} 
                          onClick={() => {
                            setSelectedTicket(ticket);
                            setShowTicketDetailModal(true);
                          }}
                          className="flex items-center justify-between px-6 py-6 hover:bg-gray-50/70 transition cursor-pointer group/item"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm border transition shadow-sm group-hover/item:scale-110 ${
                              ticket.status === 'resolved' ? 'bg-green-50 text-green-600 border-green-100' : 
                              ticket.status === 'in-progress' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                              'bg-gray-100 text-gray-400 border-gray-200'
                            }`}>
                              {ticket.status === 'resolved' ? <CheckCircle2 size={24} /> : <MessageSquare size={24} />}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-base group-hover/item:text-primary transition-colors">{ticket.subject}</p>
                              <p className="text-sm text-gray-500 line-clamp-1 max-w-md">{ticket.message}</p>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">
                                SUBMITTED {new Date(ticket.createdAt).toLocaleDateString()} · TYPE: {ticket.type}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm transition hover:opacity-80 active:scale-95 ${
                              ticket.status === 'resolved' ? 'bg-green-100 text-green-700' :
                              ticket.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {ticket.status}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-16 flex flex-col items-center">
                        <div className="bg-gray-50 w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                          <MessageSquare size={36} className="text-gray-300" />
                        </div>
                        <p className="text-base font-black text-gray-900 uppercase tracking-widest mb-2">No Support History</p>
                        <p className="text-xs text-gray-400 font-bold max-w-[240px] uppercase leading-relaxed">Your submitted billing inquiries will appear here.</p>
                      </div>
                    )
                  ) : (isStatementOpen ? statement : completedApts).length > 0 ? (
                    (isStatementOpen ? statement : completedApts).slice(0, isStatementOpen ? 50 : 8).map((tx, i) => {
                      const isIncome = isStatementOpen ? tx.type === 'income' : true;
                      const amount = isStatementOpen ? tx.amount : (tx.doctorId?.doctorProfile?.consultationFee || earnings.averagePerAppointment || 0);

                      return (
                        <div key={tx._id || i} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/70 transition">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleDownloadReceipt(tx)}
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border transition hover:scale-110 active:scale-95 ${isIncome ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}
                              title="Download Receipt"
                            >
                              {isIncome ? <Download size={18} /> : <ArrowUpRight size={18} />}
                            </button>
                            <div>
                              <p className="font-bold text-gray-900 text-sm">
                                {isStatementOpen ? tx.description : (tx.patientId?.name || 'Patient Consultation')}
                              </p>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                {isStatementOpen ? (new Date(tx.date).toLocaleDateString()) : (tx.consultationType || 'In-Person')}
                                {!isStatementOpen && (tx.timeSlot || tx.time) ? ` · ${tx.timeSlot || tx.time}` : ''}
                                {isStatementOpen && ` · ${tx.status}`}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-black text-sm ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                              {isIncome ? '+' : '-'}${amount}
                            </p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                              {tx.date ? new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 flex flex-col items-center">
                      <div className="bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
                        <History size={28} className="text-gray-300" />
                      </div>
                      <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">No Records Found</p>
                      <p className="text-xs text-gray-400 font-medium max-w-[200px]">Financial activity will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Bank Info + Quick Insights */}
            <div className="space-y-6">
              {/* Bank Account Info */}
              <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden group shadow-xl shadow-indigo-200">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition duration-500">
                  <Wallet size={100} />
                </div>
                <h3 className="text-xl font-black mb-2">Connected Bank</h3>
                <p className="text-indigo-300 font-bold text-sm mb-8 uppercase tracking-widest opacity-60">Verified &amp; Secure</p>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <p className="font-extrabold">{bankDetails.bankName || 'Not Set'}</p>
                    <p className="text-xs font-bold text-indigo-300 tracking-[0.2em] mt-0.5">
                      {bankDetails.accountNumber ? `•••• ${bankDetails.accountNumber.slice(-4)}` : '•••• 0000'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBankModal(true)}
                  className="w-full py-3 bg-white text-indigo-900 rounded-2xl font-black text-sm hover:scale-[1.02] active:scale-[0.98] transition shadow-lg shadow-indigo-950/20"
                >
                  Change Account
                </button>
              </div>

              {/* Financial Quick Facts */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2 tracking-tight uppercase">Quick Insights</h3>
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Top Specialization</p>
                      <p className="font-black text-gray-900">Cardiology</p>
                    </div>
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                      <TrendingUp size={16} />
                    </div>
                  </div>
                  <div className="flex justify-between items-start pt-6 border-t border-gray-50">
                    <div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Tax Estimated</p>
                      <p className="font-black text-gray-900">$1,240.50</p>
                    </div>
                    <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                      <TrendingDown size={16} />
                    </div>
                  </div>
                  <div className="flex justify-between items-start pt-6 border-t border-gray-50">
                    <div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Highest Daily</p>
                      <p className="font-black text-gray-900">$850.00</p>
                    </div>
                    <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                      <ArrowUpRight size={16} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Support */}
              <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 border-dashed text-center">
                <p className="text-xs font-bold text-gray-400 leading-relaxed">
                  Have questions about your payouts? Contact our <span 
                    onClick={() => setShowSupportModal(true)}
                    className="text-primary font-black cursor-pointer hover:underline"
                  >
                    Billing Support
                  </span> team.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Withdraw Modal */}
      {
        showWithdrawModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowWithdrawModal(false)} />
            <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-lg p-10 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Withdraw Funds</h2>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Request payout to bank</p>
                </div>
                <button onClick={() => setShowWithdrawModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl transition text-gray-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleWithdraw} className="space-y-8">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Amount to Withdraw</label>
                    <span className="text-xs font-black text-primary uppercase">Available: ${earnings.withdrawable}</span>
                  </div>
                  <div className="relative group">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl font-black text-gray-300 group-focus-within:text-primary transition">$</span>
                    <input
                      type="number"
                      required
                      min="1"
                      max={earnings.withdrawable}
                      step="0.01"
                      className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[24px] py-6 pl-12 pr-6 text-3xl font-black outline-none transition"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                    />
                  </div>
                  <div className="mt-4 p-4 bg-orange-50 rounded-2xl border border-orange-100 flex gap-3">
                    <AlertCircle size={20} className="text-orange-500 shrink-0" />
                    <p className="text-[10px] font-bold text-orange-700 leading-relaxed uppercase tracking-tight">
                      Funds will be transferred to your connected bank account ending in **4829**. Process might take 2-3 business days.
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-[28px] p-6 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-gray-400">Withdrawal Amount</span>
                    <span className="font-black text-gray-900">${Number(withdrawAmount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-3 border-t border-gray-200">
                    <span className="font-extrabold text-gray-900">Total Payout</span>
                    <span className="font-black text-primary text-lg">${Number(withdrawAmount || 0).toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={withdrawMutation.isPending || !withdrawAmount}
                  className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {withdrawMutation.isPending ? 'Processing...' : 'Confirm Withdrawal'}
                  {!withdrawMutation.isPending && <ArrowUpRight size={20} />}
                </button>
              </form>
            </div>
          </div>
        )
      }

      {/* Bank Details Modal */}
      {
        showBankModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowBankModal(false)} />
            <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-lg p-10 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Update Bank Info</h2>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Configure payout destination</p>
                </div>
                <button onClick={() => setShowBankModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl transition text-gray-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleBankUpdate} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Bank Name</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition"
                      placeholder="e.g. Chase Business"
                      value={bankForm.bankName}
                      onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Account Holder</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition"
                      placeholder="e.g. Dr. John Doe"
                      value={bankForm.accountHolder}
                      onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Account Number</label>
                      <input
                        type="text"
                        required
                        className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition"
                        placeholder="•••• 1234"
                        value={bankForm.accountNumber}
                        onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Routing Number</label>
                      <input
                        type="text"
                        required
                        className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition"
                        placeholder="9 Digits"
                        value={bankForm.routingNumber}
                        onChange={(e) => setBankForm({ ...bankForm, routingNumber: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={bankUpdateMutation.isPending}
                  className="w-full py-5 bg-indigo-900 text-white rounded-[24px] font-black text-lg hover:bg-indigo-950 transition shadow-xl shadow-indigo-200 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                >
                  {bankUpdateMutation.isPending ? 'Saving...' : 'Save Bank Details'}
                  {!bankUpdateMutation.isPending && <CheckCircle size={20} />}
                </button>
              </form>
            </div>
          </div>
        )
      }

      {/* Billing Support Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowSupportModal(false)} />
          <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-lg p-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Billing Support</h2>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Send an inquiry regarding payouts</p>
              </div>
              <button onClick={() => setShowSupportModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl transition text-gray-400">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSupportSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Subject</label>
                <input
                  type="text"
                  required
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition"
                  placeholder="e.g. Question about recent payout"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Message</label>
                <textarea
                  required
                  rows={4}
                  className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white rounded-[20px] py-4 px-6 font-bold outline-none transition resize-none"
                  placeholder="Explain your inquiry in detail..."
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3">
                <AlertCircle size={20} className="text-blue-500 shrink-0" />
                <p className="text-[10px] font-bold text-blue-700 leading-relaxed uppercase tracking-tight">
                  Our billing team typically responds within 24-48 business hours via your registered email.
                </p>
              </div>

              <button
                type="submit"
                disabled={supportMutation.isPending}
                className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {supportMutation.isPending ? 'Sending...' : 'Send Message'}
                {!supportMutation.isPending && <Send size={20} />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {showTicketDetailModal && selectedTicket && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowTicketDetailModal(false)} />
          <div className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-2xl p-10 animate-in zoom-in-95 duration-200 border border-gray-100">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-50">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  selectedTicket.status === 'resolved' ? 'bg-green-50 text-green-600' : 
                  selectedTicket.status === 'in-progress' ? 'bg-blue-50 text-blue-600' : 
                  'bg-gray-50 text-gray-400'
                }`}>
                  {selectedTicket.status === 'resolved' ? <CheckCircle2 size={32} /> : <MessageSquare size={32} />}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">{selectedTicket.subject}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                      selectedTicket.status === 'resolved' ? 'bg-green-100 text-green-700' :
                      selectedTicket.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {selectedTicket.status}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      ID: {selectedTicket._id?.toString().slice(-8).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={() => setShowTicketDetailModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl transition text-gray-400">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-8 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Inquiry Message</p>
                <p className="text-gray-700 leading-relaxed font-medium whitespace-pre-wrap">{selectedTicket.message}</p>
                <div className="mt-6 pt-6 border-t border-gray-200/50">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Sent on {new Date(selectedTicket.createdAt).toLocaleString()} · Type: {selectedTicket.type}
                  </p>
                </div>
              </div>

              {selectedTicket.adminResponse ? (
                <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition duration-500">
                    <CheckCircle2 size={80} className="text-primary" />
                  </div>
                  <p className="text-xs font-black text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    Support Team Resolution
                  </p>
                  <p className="text-gray-900 leading-relaxed font-bold whitespace-pre-wrap">{selectedTicket.adminResponse}</p>
                  <div className="mt-6 pt-6 border-t border-primary/10">
                    <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">
                      Resolved on {new Date(selectedTicket.resolvedAt || selectedTicket.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#FFFBEB] rounded-3xl p-8 border border-[#FEF3C7] flex gap-5 items-start">
                  <div className="bg-white rounded-full p-1 shadow-sm">
                    <AlertCircle size={28} className="text-[#F59E0B] shrink-0" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-[#92400E] uppercase tracking-wide mb-1">Awaiting Response</p>
                    <p className="text-sm text-[#B45309] font-bold leading-relaxed uppercase">
                      Our billing experts are reviewing your inquiry. You'll receive an email notification once we respond.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-gray-50 text-center">
              <button
                onClick={() => setShowTicketDetailModal(false)}
                className="px-10 py-4 bg-gray-900 text-white rounded-[24px] font-black hover:bg-gray-800 transition shadow-xl"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorEarnings;
