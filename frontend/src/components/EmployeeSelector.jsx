import React from 'react';
import { Users } from 'lucide-react';

export default function EmployeeSelector({
  employees = [],
  selectedEmployeeId = '',
  onChange,
  allowAll = false,
  label = 'Viewing employee',
}) {
  if (!employees.length && !allowAll) {
    return null;
  }

  return (
    <div className="employee-selector">
      <Users size={15} className="employee-selector-icon" />
      <label className="employee-selector-label" htmlFor="manager-employee-select">
        {label}
      </label>
      <select
        id="manager-employee-select"
        className="form-control employee-selector-select"
        value={selectedEmployeeId}
        onChange={(e) => onChange(e.target.value)}
      >
        {allowAll && <option value="">All Employees</option>}
        {!allowAll && !selectedEmployeeId && <option value="">Default Employee</option>}
        {employees.map((emp) => (
          <option key={emp.id} value={String(emp.id)}>
            {emp.full_name} ({emp.department || emp.username})
          </option>
        ))}
      </select>
    </div>
  );
}
