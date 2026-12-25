import { formatVnd } from "../product";

export function Price({ amount, compareAt, prefix }: { amount: number; compareAt?: number; prefix?: string }) {
  return (
    <>
      {prefix}
      <span>{formatVnd(amount)}</span>
      {compareAt !== undefined && compareAt > amount && (
        <>
          {" "}
          <s className="text-[0.7em] font-normal opacity-60">
            <span className="sr-only">Giá gốc </span>
            {formatVnd(compareAt)}
          </s>
        </>
      )}
    </>
  );
}
