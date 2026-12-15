import Skeleton from "./Skeleton";

type Props = {
  width?: string;
  height?: number;
};

export default function SkeletonButton({
  width = "w-full",
  height = 50,
}: Props) {
  return (
    <Skeleton
      className={`${width} rounded-xl`}
      style={{ height }}
    />
  );
}