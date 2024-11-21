import { sampleFilterSubscriptions } from "@/data/sample-filtersubscriptions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterSubscription } from "@/types/FilterSubscription";

export const SelectSampleSubscription = ({
  onSelectSampleSubscription,
}: {
  onSelectSampleSubscription: (subscription: FilterSubscription) => void;
}) => {
  return (
    <Select
      value={""}
      onValueChange={(id) => {
        // Find the selected sample subscription
        const subscription = sampleFilterSubscriptions.find(
          (sample) => sample.id === id
        );

        if (!subscription) {
          alert("Please select a subscription");
          return;
        }

        onSelectSampleSubscription(subscription);
      }}
    >
      <SelectTrigger className="w-[300px]">
        <SelectValue placeholder="Add Sample Subscription" />
      </SelectTrigger>
      <SelectContent>
        {sampleFilterSubscriptions.map((sample) => (
          <SelectItem key={sample.id} value={sample.id}>
            {sample.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
