import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Input } from '../common/Input';
import { CategorySelect } from '../common/CategorySelect';

export const BudgetForm = ({ onSubmit, initialData = null }) => {
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues: initialData || {
      period: 'monthly',
      alert_at: 80,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]
    }
  });

  const onFormSubmit = async (data) => {
    if (data.amount) data.amount = parseFloat(data.amount);
    if (data.alert_at) data.alert_at = parseInt(data.alert_at);
    
    if (data.start_date) data.start_date = new Date(data.start_date).toISOString();
    if (data.end_date) data.end_date = new Date(data.end_date).toISOString();
    
    if (!data.category_id || data.category_id.trim() === '') {
      data.category_id = null;
    }

    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      <Input
        type="text"
        label="Title"
        placeholder="Budget name"
        {...register('name', { required: 'Required' })}
        error={errors.name?.message}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          type="date"
          label="Start Date"
          {...register('start_date', { required: 'Required' })}
          error={errors.start_date?.message}
        />
        <Input
          type="date"
          label="End Date"
          {...register('end_date', { required: 'Required' })}
          error={errors.end_date?.message}
        />
      </div>

      <Input
        type="number"
        step="0.01"
        label="Limit Amount"
        placeholder="0.00"
        {...register('amount', { 
          required: 'Required',
          min: { value: 0.01, message: 'Positive only' }
        })}
        error={errors.amount?.message}
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Period</label>
          <select 
            {...register('period', { required: 'Required' })}
            className="w-full h-10 bg-[#0a0a0a] border border-white/10 rounded-lg px-3 text-white text-sm focus:outline-none focus:border-white transition-all appearance-none"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <Input
          type="number"
          label="Alert At (%)"
          {...register('alert_at', { min: 0, max: 100 })}
          error={errors.alert_at?.message}
        />
      </div>

      <Controller
        name="category_id"
        control={control}
        render={({ field }) => (
          <CategorySelect 
            label="Category"
            value={field.value}
            onChange={field.onChange}
            error={errors.category_id?.message}
            type="expense"
          />
        )}
      />

      <button type="submit" className="w-full h-12 bg-white text-black rounded-lg font-bold text-[10px] uppercase tracking-[2px] transition-all hover:bg-zinc-200 mt-4">
        {initialData ? 'Update Budget' : 'Add Budget'}
      </button>
    </form>
  );
};