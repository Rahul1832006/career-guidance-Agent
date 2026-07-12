const SkeletonCard = ({ lines = 3, hasImage = false }) => (
  <div className="card p-5 animate-pulse">
    {hasImage && <div className="skeleton h-36 w-full mb-4 rounded-xl" />}
    <div className="skeleton h-5 w-3/4 mb-3" />
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className={`skeleton h-3 mb-2 ${i === lines - 1 ? 'w-1/2' : 'w-full'}`} />
    ))}
    <div className="flex gap-2 mt-4">
      <div className="skeleton h-8 w-24 rounded-lg" />
      <div className="skeleton h-8 w-20 rounded-lg" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 4, ...props }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} {...props} />)}
  </div>
);

export default SkeletonCard;
