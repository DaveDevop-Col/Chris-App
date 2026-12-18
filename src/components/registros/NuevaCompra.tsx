'use client'

import { useEffect, useState, useRef, type FormEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import { fechaHoyBogota } from '@/lib/fecha'
import { crearCompra } from '@/lib/datos'
import type { Compra } from '@/lib/types'

type Props = {
  compraAbierta: Compra | null
  onCreada: (modo: 'uno' | 'varios') => void
  contadorCompraHoy?: number
  mostrarBoton?: boolean
}

export default function NuevaCompra(
  { compraAbierta, onCreada, contadorCompraHoy, mostrarBoton = true }: Props
) {
  const { user } = useAuth()
  const [mostrando, setMostrando] = useState(false)
  const [pregunta, setPregunta] = useState(false)
  const [modo, setModo] = useState<'uno' | 'varios' | null>(null)
  const [fecha, setFecha] = useState(fechaHoyBogota())
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const creandoRef = useRef(false)

  // Solo un useEffect: actualizar estado cuando cambia compraAbierta
  useEffect(() => {
    if (compraAbierta) {
      setMostrando(false)
      setPregunta(false)
      setModo(null)
    }
  }, [compraAbierta])

  if (compraAbierta) return null
  if (!mostrarBoton) return null

  if (!mostrando) {
    return (
      <div className='tarjeta'>
        <button className='boton boton--primario' type='button' onClick={() => setMostrando(true)}>
          Nueva compra
        </button>
      </div>
    )
  }

  if (mostrando && !pregunta) {
    return (
      <div className='tarjeta'>
        <p>¿Vas a registrar más de un producto?</p>
        <div className='formulario__acciones'>
          <button
            className='boton boton--primario'
            type='button'
            onClick={() => {
              setModo('varios')
              setPregunta(true)
            }}
          >
            Sì, varios productos
          </button>
          <button
            className='boton boton--secundario'
            type='button'
            onClick={() => {
              setModo('uno')
              setPregunta(true)
            }}
          >
            No, solo uno
          </button>
        </div>
      </div>
    )
  }

  if (mostrando && !pregunta) {
    return (
      <div className='tarjeta'>
        <p>¿Vas a registrar más de un producto?</p>
        <div className='formulario__acciones'>
          <button
            className='boton boton--primario'
            type='button'
            onClick={() => {
              setModo('varios')
              setPregunta(true)
            }}
          >
            Sì, varios productos
          </button>
          <button
            className='boton boton--secundario'
            type='button'
            onClick={() => {
              setModo('uno')
              setPregunta(true)
            }}
          >
            No, solo uno
          </button>
        </div>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user || !modo || creandoRef.current) return
    creandoRef.current = true
    setError(null)
    setGuardando(true)
    try {
      // Enviamos solo la fecha; la base de datos asigna el nombre automáticamente
      await crearCompra(user.id, { descripcion: null, fecha })
      onCreada(modo)
      setMostrando(false)
      setPregunta(false)
      setModo(null)
    } catch (e) {
      console.error(e)
      setError(e instanceof Error ? e.message : 'No se pudo crear la compra')
    } finally {
      creandoRef.current = false
      setGuardando(false)
    }
  }

  return (
    <form className='tarjeta formulario' onSubmit={handleSubmit} noValidate>
      <h2 className='lista__titulo'>Nueva compra</h2>

      <div className='formulario__acciones'>
        <button
          className='boton boton--primario' type='submit' disabled={guardando || creandoRef.current}
        >
          Crear compra
        </button>
        <button
          className='boton boton--secundario' type='button' disabled={guardando || creandoRef.current}
          onClick={() => {
            setMostrando(false)
            setPregunta(false)
            setModo(null)
          }}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}