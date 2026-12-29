import type { UseFormRegisterReturn } from 'react-hook-form';

const ROLES = [
  { value: 'learner', label: 'Learner', hint: "You're here to take courses. You can publish your own too." },
  { value: 'educator', label: 'Educator', hint: "You're here to teach. Create and publish courses." },
];

export function RoleSwitch({ value, field }: { value: string; field: UseFormRegisterReturn }) {
  const index = ROLES.findIndex((role) => role.value === value);

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">
        I am a<span aria-hidden="true" className="ml-0.5 text-destructive">*</span>
      </legend>
      <div className="neu-inset relative grid grid-cols-2 rounded-xl p-1">
        <span aria-hidden="true" className="role-thumb" style={{ transform: `translateX(${index * 100}%)` }} />
        {ROLES.map((role) => (
          <label key={role.value} className="relative cursor-pointer">
            <input type="radio" value={role.value} required className="peer sr-only" {...field} />
            <span className="flex h-11 items-center justify-center rounded-lg text-sm font-semibold text-muted-foreground transition-colors duration-300 peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
              {role.label}
            </span>
          </label>
        ))}
      </div>
      <div className="mt-2 grid text-xs text-muted-foreground">
        {ROLES.map((role) => (
          <p
            key={role.value}
            aria-hidden={role.value !== value}
            className={`col-start-1 row-start-1 transition duration-300 ${role.value === value ? 'opacity-100' : 'translate-y-1 opacity-0'}`}
          >
            {role.hint}
          </p>
        ))}
      </div>
    </fieldset>
  );
}
