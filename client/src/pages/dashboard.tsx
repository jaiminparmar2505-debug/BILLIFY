import { useQuery } from "@tanstack/react-query";
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Package,
} from "lucide-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/stat-card";
import { PageHeader } from "@/components/page-header";
import type { DashboardStats } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard"],
  });

  const chartData = {
    labels: stats?.monthlySales.map((m) => m.month) || [],
    datasets: [
      {
        label: "Monthly Sales",
        data: stats?.monthlySales.map((m) => m.sales) || [],
        fill: true,
        borderColor: "hsl(217, 91%, 60%)",
        backgroundColor: "hsla(217, 91%, 60%, 0.1)",
        tension: 0.4,
        pointBackgroundColor: "hsl(217, 91%, 60%)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "hsl(222, 47%, 11%)",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => formatCurrency(context.raw),
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
      y: {
        grid: {
          color: "hsl(214, 20%, 90%)",
        },
        border: {
          display: false,
        },
        ticks: {
          callback: (value: any) => formatCurrency(value),
        },
      },
    },
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <PageHeader title="Dashboard" description="Overview of your business" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your business performance"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Sales"
          value={formatCurrency(stats?.totalSales || 0)}
          icon={TrendingUp}
          variant="success"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(stats?.totalExpenses || 0)}
          icon={TrendingDown}
          variant="danger"
        />
        <StatCard
          title="Net Profit"
          value={formatCurrency(stats?.netProfit || 0)}
          icon={IndianRupee}
          variant={(stats?.netProfit || 0) >= 0 ? "success" : "danger"}
        />
        <StatCard
          title="Low Stock Items"
          value={stats?.lowStockItems.length || 0}
          icon={AlertTriangle}
          variant={(stats?.lowStockItems.length || 0) > 0 ? "warning" : "default"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base font-medium">Sales Trend</CardTitle>
            <Badge variant="secondary">Last 6 Months</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Line data={chartData} options={chartOptions as any} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <CardTitle className="text-base font-medium">Low Stock Alert</CardTitle>
            <Badge variant="outline" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              {stats?.lowStockItems.length || 0}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {stats?.lowStockItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Package className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    All products are well stocked
                  </p>
                </div>
              ) : (
                stats?.lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`low-stock-item-${item.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.category}
                      </p>
                    </div>
                    <Badge
                      variant={item.stockQuantity === 0 ? "destructive" : "secondary"}
                      className="ml-2 shrink-0"
                    >
                      {item.stockQuantity} left
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
