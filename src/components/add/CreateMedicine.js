import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createMedicine } from '../../store/slices/medicineSlice'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Loader2, ArrowLeft } from 'lucide-react'

const schema = z.object({
  name: z.string().min(1, 'Medicine name is required'),
  description: z.string().min(1, 'Description is required'),
  barcode: z.string().min(1, 'Barcode is required'),
})

const CreateMedicine = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { uid, role } = useSelector((state) => state.firebase.auth)
  const { loading } = useSelector((state) => state.medicine)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) })

  if (!uid) return <Navigate to="/signin" replace />
  if (role === 'doctor') return <Navigate to="/prescriptions" replace />

  const onSubmit = async (data) => {
    try {
      await dispatch(createMedicine(data)).unwrap()
      toast.success('Medicine added to catalog')
      navigate('/medicines')
    } catch (err) {
      toast.error(err?.message || 'Failed to add medicine')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link to="/medicines">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add Medicine</h1>
          <p className="text-sm text-slate-500 mt-0.5">Add a new medicine to the catalog</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-lg">Medicine Details</CardTitle>
          <CardDescription>Fill in the medicine information below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name">Medicine Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="e.g. Paracetamol 500mg"
                aria-describedby={errors.name ? 'name-error' : undefined}
                {...register('name')}
              />
              {errors.name && (
                <p id="name-error" className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the medicine, its uses, side effects…"
                rows={4}
                aria-describedby={errors.description ? 'description-error' : undefined}
                {...register('description')}
              />
              {errors.description && (
                <p id="description-error" className="text-xs text-red-500">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="barcode">Barcode</Label>
              <Input
                id="barcode"
                type="text"
                placeholder="e.g. 8901234567890"
                aria-describedby={errors.barcode ? 'barcode-error' : undefined}
                {...register('barcode')}
              />
              {errors.barcode && (
                <p id="barcode-error" className="text-xs text-red-500">{errors.barcode.message}</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Adding…' : 'Add Medicine'}
              </Button>
              <Button type="button" variant="outline" onClick={() => reset()}>
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateMedicine
