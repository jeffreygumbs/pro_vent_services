import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function Placeholder({
  title,
  description = "This section is under construction.",
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl py-12">
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/management-portal">Back to dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
