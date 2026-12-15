import Skeleton from "./Skeleton";

type Props = {
  width?: string;
  height?: number;
};

export default function SkeletonText({
  width = "w-full",
  height = 12,
}: Props) {
  return (
    <Skeleton
      className={`${width} rounded-md`}
      style={{ height }}
    />
  );
}