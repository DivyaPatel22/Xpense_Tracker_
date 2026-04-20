import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { BudgetForm } from '../../components/forms/BudgetForm';
import { budgetService } from '../../services/budget';
import { useToast } from '../../components/common/Toast';
import { Plus, Target, Trash2, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../../utils/formatting';

export const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetService.getBudgets();
      const data = response.data.items || [];
      setBudgets(Array.isArray(data) ? data : []);
    } catch (error) {
      addToast('Error loading budgets.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBudget = async (formData) => {
    try {
      await budgetService.createBudget(formData);
      addToast('Budget added');
      setShowModal(false);
      await loadBudgets();
    } catch (error) {
      addToast('Failed to save.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this budget?")) return;
    try {
      await budgetService.deleteBudget(id);
      addToast('Budget deleted');
      await loadBudgets();
    } catch (error) {
      addToast('Failed to delete.', 'error');
    }
  };

  return (
    <>
      <MainLayout>
        <div className="p-8 space-y-8 max-w-7xl mx-auto">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Budgets</h1>
              <p className="text-zinc-500 mt-1 text-sm font-medium">Manage your spending limits.</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 bg-white text-black rounded-lg text-[10px] font-bold uppercase tracking-[2px] transition-all hover:bg-zinc-200 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Budget
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {loading ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="h-48 bg-white/5 rounded-lg animate-pulse border border-white/5"></div>
              ))
            ) : budgets.length > 0 ? (
              budgets.map((budget) => {
                const spent = Number(budget.spent) || 0;
                const amount = Number(budget.amount) || 1;
                const percentage = Math.min((spent / amount) * 100, 100);
                const isOverBudget = percentage >= 100;
                const isNearLimit = percentage >= (budget.alert_at || 80);
                
                let barColor = "bg-white";
                if (isOverBudget) barColor = "bg-red-500";
                else if (isNearLimit) barColor = "bg-amber-500";

                return (
                  <div key={budget.id} className="pro-card p-8 flex flex-col bg-[#050505]">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded border border-white/5 flex items-center justify-center bg-white/5">
                          <Target className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-lg tracking-tight mb-1">{budget.name}</p>
                          <div className="flex items-center gap-2 mt-1 text-[9px] font-bold uppercase tracking-[1px] text-zinc-500">
                             <span className="border border-white/10 px-2 py-0.5 rounded">
                              {budget.period}
                            </span>
                            <span className="text-white border border-white/10 px-2 py-0.5 rounded">
                              Active
                            </span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(budget.id)}
                        className="p-2 text-zinc-600 hover:text-white transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-8">
                      <div className="flex justify-between text-[9px] font-bold uppercase tracking-[1px] mb-3 text-zinc-500">
                        <span>Spent <span className="text-white ml-1">{formatCurrency(spent)}</span></span>
                        <span>Limit <span className="text-white ml-1">{formatCurrency(amount)}</span></span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${barColor}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center mt-6">
                        <span className="text-[9px] font-bold text-zinc-600 tracking-[1px] uppercase">{percentage.toFixed(0)}% Used</span>
                        {isOverBudget ? (
                          <span className="text-[9px] font-bold uppercase tracking-[1px] text-red-500 flex items-center gap-1.5">
                            <AlertCircle className="w-3 h-3" /> Over Budget
                          </span>
                        ) : isNearLimit ? (
                          <span className="text-[9px] font-bold uppercase tracking-[1px] text-amber-500 flex items-center gap-1.5">
                            <AlertCircle className="w-3 h-3" /> Near Limit
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold uppercase tracking-[1px] text-white flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3" /> Under Budget
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="lg:col-span-2">
                <EmptyState 
                  title="No budgets"
                  description="You haven't set any budgets yet."
                  icon={Target}
                  actionLabel="Add Budget"
                  onAction={() => setShowModal(true)}
                />
              </div>
            )}
          </div>
          
          <div className="pro-card p-10 bg-[#050505] flex flex-col md:flex-row items-center gap-8 border-white/5">
            <div className="w-16 h-16 border border-white/5 rounded-lg bg-white/5 flex items-center justify-center text-white flex-shrink-0">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-2 tracking-tight">Spending Limits</h4>
              <p className="text-zinc-500 leading-relaxed text-sm font-medium max-w-2xl opacity-80">
                Budgets help you track your spending and stay within your limits. We'll notify you when you're getting close to your set amount.
              </p>
            </div>
          </div>
        </div>
      </MainLayout>

      <Modal isOpen={showModal} title="New Budget" onClose={() => setShowModal(false)}>
        <BudgetForm onSubmit={handleAddBudget} />
      </Modal>
    </>
  );
};