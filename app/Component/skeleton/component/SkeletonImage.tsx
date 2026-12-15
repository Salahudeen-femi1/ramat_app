import Skeleton from "./Skeleton";

type Props = {
  width?: number | `${number}%`;
  height?: number;
  rounded?: string;
};

export default function SkeletonImage({
  width = "100%",
  height = 120,
  rounded = "rounded-xl",
}: Props) {
  return (
    <Skeleton
      className={rounded}
      style={{ width, height }}
    />
  );
}