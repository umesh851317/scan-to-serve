const MenuSkeleton = () => {
  return (
    <div className="flex h-full min-h-0 animate-pulse overflow-hidden">
      {/* Sidebar skeleton */}
      <aside className="hidden w-64 shrink-0 space-y-5 border-r border-gray-700 p-4 sm:block">
        <div className="h-10 rounded-lg bg-gray-700" />
        <div className="h-5 w-3/4 rounded bg-gray-700" />
        <div className="h-5 w-1/2 rounded bg-gray-700" />
      </aside>

      {/* Menu cards skeleton */}
      <div className="min-w-0 flex-1 overflow-hidden p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-gray-700 p-3"
            >
              <div className="aspect-video rounded-lg bg-gray-700" />
              <div className="h-5 w-3/4 rounded bg-gray-700" />
              <div className="h-4 w-1/2 rounded bg-gray-700" />
              <div className="h-9 rounded-lg bg-gray-700" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MenuSkeleton;
