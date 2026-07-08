import { cn } from "@/lib/utils";

/**
 * FormField (molecule) — label 12/600 abu + kontrol + slot error/tips.
 * Error menggeser konten ke bawah (bukan overlay) supaya tak menutupi
 * input. Label terhubung ke kontrol lewat htmlFor/id.
 */
export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({ label, htmlFor, error, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 font-sans text-xs font-semibold text-teks-samar"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 font-sans text-[12.5px] font-semibold leading-snug text-bata-teks">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 font-sans text-[12.5px] font-medium leading-snug text-teks-samar">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
