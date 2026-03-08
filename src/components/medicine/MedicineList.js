import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { collection, onSnapshot, orderBy, query, limit } from 'firebase/firestore'
import { db } from '../../config/fbConfig'
import { setMedicines } from '../../store/slices/medicineSlice'
import { Card, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Skeleton } from '../ui/skeleton'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/table'
import { Plus, Pill } from 'lucide-react'
import { toast } from 'sonner'

const MedicineList = () => {
  const dispatch = useDispatch()
  const medicines = useSelector((state) => state.medicine.medicines)
  const [initialLoading, setInitialLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'medicine'), orderBy('createdAt', 'desc'), limit(50))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.()?.toLocaleDateString() ?? '',
        }))
        dispatch(setMedicines(data))
        setInitialLoading(false)
      },
      (err) => {
        setInitialLoading(false)
        setLoadError('Failed to load medicines')
        toast.error(err?.message || 'Failed to load medicines')
      }
    )
    return () => unsubscribe()
  }, [dispatch])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medicines</h1>
          <p className="text-sm text-slate-500 mt-1">Browse and manage the medicine catalog</p>
        </div>
        <Button asChild>
          <Link to="/medicines/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Medicine
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loadError ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-red-500 font-medium">{loadError}</p>
            </div>
          ) : initialLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : medicines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Pill className="h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">No medicines yet</p>
              <p className="text-slate-400 text-sm mt-1">Add your first medicine to the catalog</p>
              <Button asChild variant="link" className="mt-3">
                <Link to="/medicines/new">Add Medicine</Link>
              </Button>
            </div>
          ) : (
            <>
            {medicines.length === 50 && (
              <p className="px-6 py-2 text-xs text-slate-400 border-b border-slate-100">
                Showing the 50 most recent medicines
              </p>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Barcode</TableHead>
                  <TableHead>Date Added</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {medicines.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell className="text-slate-600 max-w-sm truncate">{m.description || '—'}</TableCell>
                    <TableCell className="text-slate-500 font-mono text-xs">{m.barcode || '—'}</TableCell>
                    <TableCell className="text-slate-500">{m.createdAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MedicineList
