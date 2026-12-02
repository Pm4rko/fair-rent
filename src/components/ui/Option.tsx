import type { ChangeEventHandler } from "react";

type Props = {
  name: string;
  value: string;
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  title: string;
  description: string;
  price?: string;
};

export function Option({ name, value, checked, onChange, title, description, price }: Props) {
  return (
    // inset ring instead of border, so the 1 -> 2 px change does not shift the layout
    <label
      className={
        "flex cursor-pointer items-start gap-3.5 rounded-[16px] bg-paper px-5 py-4 ring-1 ring-line-strong ring-inset " +
        "transition-[box-shadow,background-color] duration-150 hover:ring-forest has-checked:bg-green-soft/40 has-checked:ring-2 has-checked:ring-forest"
      }
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className={
          "mt-0.5 size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border-2 border-line-strong bg-paper " +
          "transition-[border-width,border-color] duration-100 checked:border-[7px] checked:border-forest"
        }
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-4">
          <span className="text-base/6 font-semibold text-ink">{title}</span>
          {price && <span className="t-button shrink-0 text-ink">{price}</span>}
        </span>
        <span className="t-body-s text-muted">{description}</span>
      </span>
    </label>
  );
}
