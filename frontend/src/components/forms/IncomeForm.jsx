import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Input } from '../common/Input';
import { CategorySelect } from '../common/CategorySelect';

export const IncomeForm = ({ onSubmit, initialData = null }) => {
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues: initialData || {
      currency: 'INR',
      date: new Date().toISOString().split('T')[0]
    }
  });

  const onFormSubmit = async (data) => {
    if (data.date) {
      data.date = `${data.date}T00:00:00`;
    }
    if (data.amount) {
      data.amount = parseFloat(data.amount);
    }
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      <Input
        type="text"
        label="Title"
        placeholder="Income title"
        {...register('title', { required: 'Required' })}
        error={errors.title?.message}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          type="date"
          label="Date"
          {...register('date', { required: 'Required' })}
          error={errors.date?.message}
        />
        <Controller
          name="category_id"
          control={control}
          render={({ field }) => (
            <CategorySelect 
              label="Category"
              value={field.value}
              onChange={field.onChange}
              error={errors.category_id?.message}
              type="income"
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          type="text"
          label="Source"
          placeholder="E.g. Salary, Bonus"
          {...register('source', { required: 'Required' })}
          error={errors.source?.message}
        />
        <Input
          type="text"
          label="Description"
          placeholder="Details"
          {...register('description')}
          error={errors.description?.message}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          type="number"
          step="0.01"
          label="Amount"
          placeholder="0.00"
          {...register('amount', { 
            required: 'Required',
            min: { value: 0.01, message: 'Positive only' }
          })}
          error={errors.amount?.message}
        />
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Currency</label>
          <select 
            {...register('currency', { required: 'Required' })}
            className="w-full h-10 bg-[#0a0a0a] border border-white/10 rounded-lg px-3 text-white text-sm focus:outline-none focus:border-white transition-all appearance-none"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
      </div>

      <button type="submit" className="w-full h-12 bg-white text-black rounded-lg font-bold text-[10px] uppercase tracking-[2px] transition-all hover:bg-zinc-200 mt-4">
        {initialData ? 'Update Income' : 'Add Income'}
      </button>
    </form>
  );
};