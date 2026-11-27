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
    <p role="note" className="flex items-center justify-center gap-2 rounded-xl2 border-2 border-black bg-white px-4 py-3 font-inter text-sm font-semibold text-brown-900">
      <AlertTriangle size={16} className="shrink-0" />
      Prototype: no real appointment is booked
    </p>
  )
}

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
      <div className="min-h-screen bg-gradient-hero pt-24 pb-16 px-4">
        <div className="max-w-md mx-auto space-y-6">
          <PathProgress current={3} />
          <div className="card w-full text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-sage-100 flex items-center justify-center mx-auto">
              <CheckCircle size={40} className="text-sage-600" />
            </div>
            <h2 className="heading-2">Demo booking complete</h2>
            <PrototypeNotice />
            <p className="body-base text-brown-700">
              Nothing was sent or stored. Please contact your own doctor to discuss your results.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <section className="pt-24 md:pt-28 pb-4 md:pb-12 bg-gradient-hero px-4">
        <div className="container-content max-w-2xl mx-auto space-y-6">
          <PathProgress current={3} />
          <div className="text-center space-y-6">
            <h1 className="heading-1">Book a Doctor Consultation</h1>
            <PrototypeNotice />
            <p className="body-lg">
              This shows how booking would work. The form is simulated.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-content max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2 space-y-5">
            <div className="card bg-cream-50 space-y-3">
              <h3 className="heading-4">What a consultation would cover</h3>
              {['Your quiz answers and HbA1c history', 'Your current medicines', 'Diet and activity'].map(item => (
                <p key={item} className="flex items-center gap-2 body-sm text-brown-700">
                  <CheckCircle size={12} className="text-sage-600 shrink-0" /> {item}
                </p>
              ))}
            </div>
          </div>

          {/* Booking form (simulated) */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-5 md:p-8">
              <h3 className="heading-3">Book Your Slot</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="font-inter text-sm font-medium text-brown-800 block mb-2">Full Name</label>
                  <input id="bk-name" {...register('name')} className="input-base" />
                  {errors.name && <p className="font-inter text-xs text-coral-600 mt-1.5">{errors.name.message}</p>}
                </div>
                <div>
                  <label htmlFor="bk-email" className="font-inter text-sm font-medium text-brown-800 block mb-2">Email</label>
                  <input id="bk-email" {...register('email')} type="email" className="input-base" />
                  {errors.email && <p className="font-inter text-xs text-coral-600 mt-1.5">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="bk-phone" className="font-inter text-sm font-medium text-brown-800 block mb-2">Mobile Number</label>
                <input id="bk-phone" {...register('phone')} placeholder="9876543210" className="input-base" />
                {errors.phone && <p className="font-inter text-xs text-coral-600 mt-1.5">{errors.phone.message}</p>}
              </div>

              <fieldset>
                <legend className="font-inter text-sm font-medium text-brown-800 block mb-2">
                  <Calendar size={14} className="inline mr-1" />
                  Preferred Time Slot
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {slots.map(slot => (
                    <label key={slot} className="cursor-pointer">
                      <input type="radio" value={slot} {...register('slot')} className="sr-only peer" />
                      <span className={`block text-center px-3 py-2 rounded-xl border-2 font-inter text-xs font-medium transition-all duration-200 cursor-pointer peer-focus-visible:ring-4 peer-focus-visible:ring-sand-600/20
                        ${watch('slot') === slot
                          ? 'border-sand-600 bg-sand-400/20 text-brown-900'
                          : 'border-cream-200 bg-cream-50 text-brown-700 hover:border-sand-400'}`}>
                        <span className="block">Doctor (demo)</span>
                        <span className="block"><Clock size={10} className="inline mr-1" />{slot}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.slot && <p className="font-inter text-xs text-coral-600 mt-1.5">{errors.slot.message}</p>}
              </fieldset>

              <div>
                <label htmlFor="bk-concern" className="font-inter text-sm font-medium text-brown-800 block mb-2">Your Primary Concern</label>
                <textarea id="bk-concern" {...register('concern')} rows={3} placeholder="e.g. My HbA1c is 6.8%, diagnosed last month..." className="input-base resize-none" />
                {errors.concern && <p className="font-inter text-xs text-coral-600 mt-1.5">{errors.concern.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Booking...
                  </span>
                ) : (
                  <>Book a doctor consultation</>
                )}
              </button>
              <p className="font-inter text-xs text-center text-brown-500">
                Prototype: no real appointment is booked. Nothing you enter is sent or stored.
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
