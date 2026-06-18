// features/node-details/components/NodeDetailsHeader.tsx
export const NodeDetailsHeader = ({ nodeType, onClose }: { nodeType: string; onClose: () => void }) => (
  <div className="flex justify-between items-center mb-4">
    <h3 className="font-bold text-lg capitalize">{nodeType} Properties</h3>
    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✖</button>
  </div>
);