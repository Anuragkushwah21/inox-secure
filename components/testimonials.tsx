"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"
import { getTestimonials } from "@/lib/api"

interface Testimonial {
  _id: string
  name: string
  role?: string
  image?: string
  content: string
}

export default function HomeTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

  // fetch testimonials
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data: Testimonial[] = await getTestimonials()
        // console.log(data)
        setTestimonials(data || [])
      } catch (error) {
        console.error("Error fetching testimonials:", error)
      }
    }
    fetchData()
  }, [])

  // next / prev
  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }
  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  // auto slide
  useEffect(() => {
    if (testimonials.length === 0) return
    const interval = setInterval(next, 5000)
    return () => clearInterval(interval)
  }, [testimonials])

  if (testimonials.length === 0) {
    return null
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-semibold text-blue-800">
            What Our Customers Say
          </h2>
          <p className="text-gray-600 mt-2">
            Real stories from our happy clients
          </p>
        </div>

        {/* Carousel */}
        <div className="relative max-w-3xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
          {/* Testimonial Card */}
          <div className="flex flex-col items-center p-10 text-center">
            <Quote className="h-10 w-10 text-blue-700 mb-4" />
            <p className="text-gray-700 italic mb-6">{testimonials[currentIndex].content}</p>
            <Image
              src={testimonials[currentIndex].image || "/placeholder.svg"}
              alt={testimonials[currentIndex].name}
              width={80}
              height={80}
              className="rounded-full mb-3 object-cover"
            />
            <h3 className="font-semibold text-lg text-blue-800">
              {testimonials[currentIndex].name}
            </h3>
            {testimonials[currentIndex].role && (
              <p className="text-gray-500 text-sm">{testimonials[currentIndex].role}</p>
            )}
          </div>

          {/* Navigation buttons */}
          {testimonials.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-blue-700 text-white p-2 rounded-full shadow hover:bg-blue-600"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-blue-700 text-white p-2 rounded-full shadow hover:bg-blue-600"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Pagination dots */}
          {testimonials.length > 1 && (
            <div className="flex justify-center gap-2 pb-6">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 w-2 rounded-full ${
                    idx === currentIndex ? "bg-blue-700" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
