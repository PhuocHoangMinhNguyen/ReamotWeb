import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { collection, onSnapshot, orderBy, query, limit } from 'firebase/firestore'
import { db } from '../../config/fbConfig'
import { setPrescriptions } from '../../store/slices/prescriptionSlice'
import { Card, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Skeleton } from '../ui/skeleton'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/table'
import { Plus, ClipboardList } from 'lucide-react'
import { toast } from 'sonner'

const PrescriptionList = () => {
  const dispatch = useDispatch()
  const prescriptions = useSelector((state) => state.prescription.prescriptions)
  const [initialLoading, setInitialLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'prescription'), orderBy('createdAt', 'desc'), limit(50))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.()?.toLocaleDateString() ?? '',
        }))
        dispatch(setPrescriptions(data))
        setInitialLoading(false)
      },
      (err) => {
        setInitialLoading(false)
        setLoadError('Failed to load prescriptions')
        toast.error(err?.message || 'Failed to load prescriptions')
      }
    )
    return () => unsubscribe()
  }, [dispatch])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescriptions</h1>
          <p className="text-sm text-slate-500 mt-1">Manage patient prescriptions</p>
        </div>
        <Button asChild>
          <Link to="/prescriptions/new">
            <Plus className="h-4 w-4 mr-2" />
            New Prescription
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
          ) : prescriptions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ClipboardList className="h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">No prescriptions yet</p>
              <p className="text-slate-400 text-sm mt-1">Create your first prescription to get started</p>
              <Button asChild variant="link" className="mt-3">
                <Link to="/prescriptions/new">Create Prescription</Link>
              </Button>
            </div>
          ) : (
            <>
            {prescriptions.length === 50 && (
              <p className="px-6 py-2 text-xs text-slate-400 border-b border-slate-100">
                Showing the 50 most recent prescriptions
              </p>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.patientEmail}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {p.number} × {p.times}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {p.type && (
                        <Badge variant="teal">{p.type}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-slate-500">{p.createdAt}</TableCell>
                    <TableCell className="text-slate-500 max-w-xs truncate">{p.note || '—'}</TableCell>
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

export default PrescriptionList
