import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FiPlus, FiSearch, FiShield } from "react-icons/fi";
import Link from "next/link";

export function QuickActions() {
  return (
    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button asChild className="flex-1 min-w-[150px]">
          <Link href="/list-item" className="flex items-center justify-center gap-2">
            <FiPlus className="h-4 w-4" />
            List Item
          </Link>
        </Button>
        <Button variant="outline" asChild className="flex-1 min-w-[150px]">
          <Link href="/rent" className="flex items-center justify-center gap-2">
            <FiSearch className="h-4 w-4" />
            Rent Item
          </Link>
        </Button>
        <Button variant="outline" asChild className="flex-1 min-w-[150px]">
          <Link href="/insurance" className="flex items-center justify-center gap-2">
            <FiShield className="h-4 w-4" />
            Insurance Status
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
