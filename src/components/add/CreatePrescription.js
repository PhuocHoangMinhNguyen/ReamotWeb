import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createPrescription } from '../../store/slices/prescriptionSlice'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select } from '../ui/select'
import { Textarea } from '../ui/textarea'
import { Loader2, ArrowLeft } from 'lucide-react'

const schema = z.object({
  patientEmail: z.string().email('Invalid patient email'),
  name: z.string().min(1, 'Medicine name is required'),
  number: z.string()
    .min(1, 'Dosage number is required')
    .regex(/^[1-9]\d*$/, 'Must be a positive whole number')
    .refine((v) => parseInt(v, 10) <= 99, 'Maximum dosage is 99'),
  times: z.string()
    .min(1, 'Dosage times is required')
    .regex(/^[1-9]\d*$/, 'Must be a positive whole number')
    .refine((v) => parseInt(v, 10) <= 12, 'Maximum is 12 times per day'),
  type: z.string().min(1, 'Medicine type is required'),
  note: z.string().optional(),
})

const CreatePrescription = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const auth = useSelector((state) => state.firebase.auth)
  const { loading } = useSelector((state) => state.prescription)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) })

  if (!auth.uid) return <Navigate to="/signin" replace />
  if (auth.role && auth.role !== 'doctor') return <Navigate to="/prescriptions" replace />

  const onSubmit = async (data) => {
    try {
      await dispatch(createPrescription(data)).unwrap()
      toast.success('Prescription created successfully')
      navigate('/prescriptions')
    } catch (err) {
      toast.error(err?.message || 'Failed to create prescription')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link to="/prescriptions">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">New Prescription</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create a prescription for a patient</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-lg">Prescription Details</CardTitle>
          <CardDescription>Fill in the prescription information below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="patientEmail">Patient Email</Label>
              <Input
                id="patientEmail"
                type="email"
                placeholder="patient@example.com"
                aria-describedby={errors.patientEmail ? 'patientEmail-error' : undefined}
                {...register('patientEmail')}
              />
              {errors.patientEmail && (
                <p id="patientEmail-error" className="text-xs text-red-500">{errors.patientEmail.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name">Medicine Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="e.g. Amoxicillin"
                aria-describedby={errors.name ? 'name-error' : undefined}
                {...register('name')}
              />
              {errors.name && (
                <p id="name-error" className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="number">Dosage (qty)</Label>
                <Input
                  id="number"
                  type="text"
                  placeholder="e.g. 1"
                  aria-describedby={errors.number ? 'number-error' : undefined}
                  {...register('number')}
                />
                {errors.number && (
                  <p id="number-error" className="text-xs text-red-500">{errors.number.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="times">Times per day</Label>
                <Input
                  id="times"
                  type="text"
                  placeholder="e.g. 3"
                  aria-describedby={errors.times ? 'times-error' : undefined}
                  {...register('times')}
                />
                {errors.times && (
                  <p id="times-error" className="text-xs text-red-500">{errors.times.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="type">Medicine Type</Label>
              <Select
                id="type"
                aria-describedby={errors.type ? 'type-error' : undefined}
                {...register('type')}
              >
                <option value="">Select type…</option>
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Liquid">Liquid</option>
                <option value="Injection">Injection</option>
                <option value="Cream">Cream</option>
                <option value="Drops">Drops</option>
                <option value="Other">Other</option>
              </Select>
              {errors.type && (
                <p id="type-error" className="text-xs text-red-500">{errors.type.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note">Note <span className="text-slate-400 font-normal">(optional)</span></Label>
              <Textarea
                id="note"
                placeholder="Additional instructions or notes…"
                rows={3}
                {...register('note')}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Creating…' : 'Create Prescription'}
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

export default CreatePrescription
