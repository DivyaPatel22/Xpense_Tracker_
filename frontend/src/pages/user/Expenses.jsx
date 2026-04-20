import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { ExpenseForm } from '../../components/forms/ExpenseForm';
import { expenseService } from '../../services/expense';
import { useToast } from '../../components/common/Toast';
import { Plus, Receipt, Calendar, Trash2, Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/formatting';

export function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const response = await expenseService.getExpenses();
      const data = response.data.items || [];
      setExpenses(Array.isArray(data) ? data : []);
    } catch (error) {
      addToast('Error loading expenses.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (formData) => {
    try {
      await expenseService.createExpense(formData);
      addToast('Expense added');
      setShowModal(false);
      await loadExpenses();
    } catch (error) {
      addToast('Failed to save.', 'error');
    }
  };
  
  const handleDelete = async (id) => {
    if(!window.confirm("Delete this expense?")) return;
    try {
      await expenseService.deleteExpense(id);
      addToast('Expense deleted');
      await loadExpenses();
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
              <h1 className="text-3xl font-bold text-white tracking-tight">Expenses</h1>
              <p className="text-zinc-500 mt-1 text-sm font-medium">List of all your expenses.</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 bg-white text-black rounded-lg text-[10px] font-bold uppercase tracking-[2px] transition-all hover:bg-zinc-200 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Expense
            </button>
          </div>

          <div className="pro-card">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-widest">
                <Wallet className="w-4 h-4" /> History
              </h3>
              <span className="text-[9px] font-bold tracking-widest text-zinc-400 border border-white/10 px-3 py-1 rounded">
                {expenses.length} TOTAL
              </span>
            </div>
            
            <div className="p-0">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse border border-white/5"></div>
                  ))}
                </div>
              ) : expenses.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {expenses.map((expense) => (
                    <div 
                      key={expense.id} 
                      className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-8 py-5 hover:bg-white/[0.02] transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded border border-white/5 flex items-center justify-center bg-white/5">
                          <Receipt className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm tracking-tight mb-1">{expense.title}</p>
                          <div className="flex items-center gap-3 text-[9px] text-zinc-500 font-bold uppercase tracking-[1px]">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/>{new Date(expense.date || expense.created_at).toLocaleDateString()}</span>
                            {expense.category_id && <span className="text-zinc-400">• Categorized</span>}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                        <p className="text-xl font-bold text-white tracking-tighter">
                          -{formatCurrency(expense.amount)}
                        </p>
                        <button 
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 text-zinc-600 hover:text-white transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12">
                  <EmptyState 
                    title="No expenses"
                    description="You haven't added any expenses yet."
                    icon={Receipt}
                    actionLabel="Add Expense"
                    onAction={() => setShowModal(true)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </MainLayout>

      <Modal isOpen={showModal} title="New Expense" onClose={() => setShowModal(false)}>
        <ExpenseForm onSubmit={handleAddExpense} />
      </Modal>
    </>
  );
}