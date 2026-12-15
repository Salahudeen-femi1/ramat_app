import Skeleton from "./Skeleton";

type Props = {
  size?: number;
};

export default function SkeletonCircle({
  size = 48,
}: Props) {
  return (
    <Skeleton
      className="rounded-full"
      style={{
        width: size,
        height: size,
      }}
    />
  );
}