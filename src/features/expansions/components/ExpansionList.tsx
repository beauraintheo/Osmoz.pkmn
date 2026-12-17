import type { CatalogExpansionListItem } from "@osmoztcg/catalog/schemas";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

const priorityCount = 4;

interface ExpansionListProps {
  expansions: CatalogExpansionListItem[];
}

export const ExpansionList = ({ expansions }: ExpansionListProps): ReactElement => (
  <ul className="grid grid-cols-2 gap-x-3 gap-y-7 pt-3 sm:grid-cols-3 md:gap-x-5 md:gap-y-9 lg:grid-cols-4">
    {expansions.map(({ code, id, logo, name, symbol }, index) => (
      <li key={id}>
        <Link
          className="group relative grid h-full min-h-36 place-items-center rounded-xl border bg-card px-3 pt-6 pb-4 hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:min-h-48 md:px-6"
          params={{ expansionId: id }}
          state={{ fromExpansionList: true }}
          to="/extensions/$expansionId"
        >
          {!code && symbol && (
            <img
              alt=""
              className="absolute -top-3 left-3 h-6 w-8 object-contain"
              height={24}
              loading={index < priorityCount ? "eager" : "lazy"}
              src={symbol}
              width={32}
            />
          )}

          {code && (
            <span
              aria-hidden="true"
              className="absolute -top-2.25 left-3 grid h-4.5 min-w-7.5 place-items-center rounded-xs border border-expansion-mark-border bg-expansion-mark px-0.5 font-black text-xs text-expansion-mark-foreground leading-none shadow-sm outline outline-expansion-mark"
            >
              <span className="scale-x-75">{code}</span>
            </span>
          )}

          {logo ? (
            <>
              <img
                alt=""
                className="h-24 w-full object-contain motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105 md:h-36"
                height={144}
                loading={index < priorityCount ? "eager" : "lazy"}
                src={logo}
                width={240}
              />

              <span className="sr-only">{name}</span>
            </>
          ) : (
            <span className="text-center font-black text-2xl italic leading-none tracking-tighter md:text-3xl">
              {name}
            </span>
          )}
        </Link>
      </li>
    ))}
  </ul>
);
