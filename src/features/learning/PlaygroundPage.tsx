import { LearningPlayer } from './LearningPlayer';
import { binarySearch } from './mocks/binarySearch';

export default function PlaygroundPage() {
  return <LearningPlayer concept={binarySearch} />;
}
