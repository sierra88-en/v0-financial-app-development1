import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"

interface Transaction {
  id: string
  descripcion: string
  monto: number
  tipo: "ingreso" | "gasto"
  fecha: string
  categoria: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transacciones Recientes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No hay transacciones recientes</p>
          ) : (
            transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-full p-2 ${transaction.tipo === "ingreso" ? "bg-emerald-100" : "bg-red-100"}`}
                  >
                    {transaction.tipo === "ingreso" ? (
                      <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{transaction.descripcion}</p>
                    <p className="text-xs text-muted-foreground">{transaction.categoria}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      transaction.tipo === "ingreso" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {transaction.tipo === "ingreso" ? "+" : "-"}${transaction.monto.toLocaleString("es-MX")}
                  </p>
                  <p className="text-xs text-muted-foreground">{transaction.fecha}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
