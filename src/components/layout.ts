/** Page frame of every page: --page wide (1344 px, more on large screens), same top and bottom spacing before the footer. */
export const frame = "mx-auto w-full max-w-(--page) px-4 pt-4 pb-12 lg:px-8 lg:pt-10 lg:pb-20";

/** Desktop column template: main 776, side 440 (scaled proportionally below 1344 px). */
export const columnsGrid = "lg:grid-cols-[minmax(0,776fr)_minmax(0,440fr)]";

/** Two columns from 1024 px with 64 px gap; one column below. */
export const columns = `flex flex-col gap-6 lg:grid lg:items-start lg:gap-16 ${columnsGrid}`;
