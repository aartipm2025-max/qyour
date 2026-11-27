'use client'

// Demo page. Reached only from a doctor-routed quiz result or a flagged dashboard reading.
// Do not link it from the nav, footer, homepage or chat.

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Calendar, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import { toast } from '@/components/ui/Toaster'
import PathProgress from '@/components/ui/PathProgress'
import { track } from '@/lib/track'
import { cn } from '@/lib/utils'

const schema = z.object({
  name:    z.string().min(2, 'Required'),
  email:   z.string().email('Invalid email'),
  phone:   z.string().regex(/^[6-9]\d{9}$/, 'Enter valid mobile number'),
  concern: z.string().min(10, 'Please describe your concern'),
  slot:    z.string().min(1, 'Please select a slot'),
})
type FormData = z.infer<typeof schema>

const slots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']

function PrototypeNotice() {
  return (
    <div role="note" className="band px-4 md:px-6 py-4">
      <p className="container-content flex items-center justify-center gap-2.5 font-inter text-[16px] font-medium text-white text-center">
        <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
        Prototype: no real appointment is booked
      </p>
    </div>
  )
}

const label = 'font-inter text-[15px] font-medium text-brown-900 block'
const errorText = 'font-inter text-[14px] font-medium text-black mt-2'

export default function DoctorBookingPage() {
  const [booked, setBooked] = useState(false)

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async () => {
    // Simulated: nothing is sent or stored.
    await new Promise(r => setTimeout(r, 1500))
    track('consult_booked')
    toast({ type: 'success', title: 'Demo booking complete', message: 'No real appointment was booked.' })
    setBooked(true)
  }

  if (booked) {
    return (
      <div className="pt-24 md:pt-28">
        <div className="px-4 md:px-6 pb-10">
          <div className="container-content max-w-2xl"><PathProgress current={3} /></div>
        </div>
        <PrototypeNotice />
        <section className="px-4 md:px-6 py-16 md:py-20">
          <div className="container-content max-w-2xl space-y-6">
            <CheckCircle size={32} strokeWidth={1.5} aria-hidden="true" />
            <h1 className="heading-1">Demo booking complete</h1>
            <p className="body-lg">Nothing was sent or stored. Please contact your own doctor to discuss your results.</p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <>
      <section className="pt-24 md:pt-28 pb-10 px-4 md:px-6">
        <div className="container-content max-w-4xl space-y-10">
          <PathProgress current={3} />
          <div className="space-y-4">
            <h1 className="heading-1">Book a Doctor Consultation</h1>
            <p className="body-lg">This shows how booking would work. The form is simulated.</p>
          </div>
        </div>
      </section>

      <PrototypeNotice />

      <section className="px-4 md:px-6 py-16 md:py-20">
        <div className="container-content max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="heading-4 mb-2">What a consultation would cover</h2>
            <ul className="divide-y divide-black/10 border-y border-black/10">
              {['Your quiz answers and HbA1c history', 'Your current medicines', 'Diet and activity'].map(item => (
                <li key={item} className="py-3.5 body-base">{item}</li>
              ))}
            </ul>
          </div>

          {/* Booking form (simulated) */}
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-8 space-y-8">
            <h2 className="heading-3">Book your slot</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label htmlFor="bk-name" className={label}>Full Name</label>
                <input id="bk-name" {...register('name')} className="input-base" autoComplete="name" />
                {errors.name && <p className={errorText}>{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="bk-email" className={label}>Email</label>
                <input id="bk-email" {...register('email')} type="email" className="input-base" autoComplete="email" />
                {errors.email && <p className={errorText}>{errors.email.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="bk-phone" className={label}>Mobile Number</label>
              <input id="bk-phone" {...register('phone')} placeholder="9876543210" className="input-base" inputMode="numeric" autoComplete="tel-national" />
              {errors.phone && <p className={errorText}>{errors.phone.message}</p>}
            </div>

            <fieldset>
              <legend className={label + ' mb-2'}>
                <Calendar size={16} className="inline mr-1.5 -mt-0.5" aria-hidden="true" />
                Preferred time slot
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8 border-t border-black/[0.12]">
                {slots.map(slot => {
                  const selected = watch('slot') === slot
                  return (
                    <label key={slot} className="cursor-pointer">
                      <input type="radio" value={slot} {...register('slot')} className="sr-only peer" />
                      <span
                        className={cn(
                          'flex items-center justify-between gap-4 min-h-[56px] px-3 border-b border-black/[0.12] font-inter text-[16px] transition-colors',
                          'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-black',
                          selected ? 'bg-neutral-100 font-medium text-black' : 'text-brown-800 hover:bg-neutral-50',
                        )}
                      >
                        <span>Doctor (demo) · <Clock size={14} className="inline -mt-0.5 mr-1" aria-hidden="true" />{slot}</span>
                        <span
                          aria-hidden="true"
                          className={cn('w-5 h-5 rounded-full border flex items-center justify-center', selected ? 'border-black bg-black' : 'border-black/40')}
                        >
                          {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
              {errors.slot && <p className={errorText}>{errors.slot.message}</p>}
            </fieldset>

            <div>
              <label htmlFor="bk-concern" className={label}>Your Primary Concern</label>
              <textarea id="bk-concern" {...register('concern')} rows={3} placeholder="e.g. My HbA1c is 6.8%, diagnosed last month..." className="input-base resize-none" />
              {errors.concern && <p className={errorText}>{errors.concern.message}</p>}
            </div>

            <div className="space-y-3">
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
                {isSubmitting ? 'Booking…' : 'Book a doctor (demo)'}
              </button>
              <p className="font-inter text-[14px] text-brown-400">
                Prototype: no real appointment is booked. Nothing you enter is sent or stored.
              </p>
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
