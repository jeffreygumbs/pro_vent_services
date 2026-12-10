"use client";

import { ClientList } from "../_components/client-list";

export default function JobsPage() {
  return (
    <ClientList
      endpoint="/api/client/jobs"
      title="My Jobs"
      description="All your scheduled, in-progress, and completed HVAC services"
      columns={[
        { key: "id", label: "Job #" },
        { key: "service", label: "Service" },
        { key: "location", label: "Location" },
        { key: "date", label: "Date" },
        { key: "status", label: "Status" },
      ]}
    />
  );
}
