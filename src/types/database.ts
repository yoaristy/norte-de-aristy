export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      cuentas: {
        Row: {
          activa: boolean
          alias: string
          ciclo_dia_cargo: number | null
          ciclo_dia_cierre: number | null
          created_at: string
          cuenta_vinculada_id: string | null
          deleted_at: string | null
          id: string
          limite_centimos: number | null
          moneda: string
          saldo_inicial_centimos: number
          tipo: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activa?: boolean
          alias: string
          ciclo_dia_cargo?: number | null
          ciclo_dia_cierre?: number | null
          created_at?: string
          cuenta_vinculada_id?: string | null
          deleted_at?: string | null
          id?: string
          limite_centimos?: number | null
          moneda?: string
          saldo_inicial_centimos?: number
          tipo: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          activa?: boolean
          alias?: string
          ciclo_dia_cargo?: number | null
          ciclo_dia_cierre?: number | null
          created_at?: string
          cuenta_vinculada_id?: string | null
          deleted_at?: string | null
          id?: string
          limite_centimos?: number | null
          moneda?: string
          saldo_inicial_centimos?: number
          tipo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cuentas_cuenta_vinculada_id_fkey"
            columns: ["cuenta_vinculada_id"]
            isOneToOne: false
            referencedRelation: "cuentas"
            referencedColumns: ["id"]
          },
        ]
      }
      deuda_pagos: {
        Row: {
          created_at: string
          deleted_at: string | null
          deuda_id: string
          fecha: string
          id: string
          importe_centimos: number
          nota: string | null
          parcial: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deuda_id: string
          fecha?: string
          id?: string
          importe_centimos: number
          nota?: string | null
          parcial?: boolean
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deuda_id?: string
          fecha?: string
          id?: string
          importe_centimos?: number
          nota?: string | null
          parcial?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deuda_pagos_deuda_id_fkey"
            columns: ["deuda_id"]
            isOneToOne: false
            referencedRelation: "deudas"
            referencedColumns: ["id"]
          },
        ]
      }
      deudas: {
        Row: {
          created_at: string
          cuota_centimos: number | null
          deleted_at: string | null
          estado: string
          id: string
          interes_pct: number | null
          nombre: string
          prioridad: number
          resto_centimos: number
          tipo: string | null
          total_centimos: number
          updated_at: string
          user_id: string
          vencimiento: string | null
        }
        Insert: {
          created_at?: string
          cuota_centimos?: number | null
          deleted_at?: string | null
          estado?: string
          id?: string
          interes_pct?: number | null
          nombre: string
          prioridad?: number
          resto_centimos: number
          tipo?: string | null
          total_centimos: number
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Update: {
          created_at?: string
          cuota_centimos?: number | null
          deleted_at?: string | null
          estado?: string
          id?: string
          interes_pct?: number | null
          nombre?: string
          prioridad?: number
          resto_centimos?: number
          tipo?: string | null
          total_centimos?: number
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Relationships: []
      }
      documentos: {
        Row: {
          adjunto_url: string | null
          avisos_dias: number[]
          created_at: string
          deleted_at: string | null
          emisor: string | null
          id: string
          tipo: string
          updated_at: string
          user_id: string
          vencimiento: string | null
        }
        Insert: {
          adjunto_url?: string | null
          avisos_dias?: number[]
          created_at?: string
          deleted_at?: string | null
          emisor?: string | null
          id?: string
          tipo: string
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Update: {
          adjunto_url?: string | null
          avisos_dias?: number[]
          created_at?: string
          deleted_at?: string | null
          emisor?: string | null
          id?: string
          tipo?: string
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Relationships: []
      }
      medicacion: {
        Row: {
          activa: boolean
          antelacion_minutos: number
          created_at: string
          deleted_at: string | null
          dias_concretos: number[] | null
          dosis: string | null
          frecuencia: string
          horas: string[]
          id: string
          nombre: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activa?: boolean
          antelacion_minutos?: number
          created_at?: string
          deleted_at?: string | null
          dias_concretos?: number[] | null
          dosis?: string | null
          frecuencia: string
          horas: string[]
          id?: string
          nombre: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          activa?: boolean
          antelacion_minutos?: number
          created_at?: string
          deleted_at?: string | null
          dias_concretos?: number[] | null
          dosis?: string | null
          frecuencia?: string
          horas?: string[]
          id?: string
          nombre?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      medicacion_tomas: {
        Row: {
          created_at: string
          deleted_at: string | null
          estado: string
          fecha: string
          hora_programada: string
          hora_real: string | null
          id: string
          medicacion_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          fecha: string
          hora_programada: string
          hora_real?: string | null
          id?: string
          medicacion_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          fecha?: string
          hora_programada?: string
          hora_real?: string | null
          id?: string
          medicacion_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "medicacion_tomas_medicacion_id_fkey"
            columns: ["medicacion_id"]
            isOneToOne: false
            referencedRelation: "medicacion"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos: {
        Row: {
          categoria: string | null
          client_id: string
          concepto: string | null
          created_at: string
          cuenta_destino_id: string | null
          cuenta_id: string
          deleted_at: string | null
          direccion: string
          estado: string
          fecha: string
          id: string
          importe_centimos: number
          ocr_estado: string | null
          periodo_tarjeta_fin: string | null
          periodo_tarjeta_inicio: string | null
          ticket_foto_url: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          categoria?: string | null
          client_id: string
          concepto?: string | null
          created_at?: string
          cuenta_destino_id?: string | null
          cuenta_id: string
          deleted_at?: string | null
          direccion: string
          estado?: string
          fecha?: string
          id?: string
          importe_centimos: number
          ocr_estado?: string | null
          periodo_tarjeta_fin?: string | null
          periodo_tarjeta_inicio?: string | null
          ticket_foto_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          categoria?: string | null
          client_id?: string
          concepto?: string | null
          created_at?: string
          cuenta_destino_id?: string | null
          cuenta_id?: string
          deleted_at?: string | null
          direccion?: string
          estado?: string
          fecha?: string
          id?: string
          importe_centimos?: number
          ocr_estado?: string | null
          periodo_tarjeta_fin?: string | null
          periodo_tarjeta_inicio?: string | null
          ticket_foto_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_cuenta_destino_id_fkey"
            columns: ["cuenta_destino_id"]
            isOneToOne: false
            referencedRelation: "cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "cuentas"
            referencedColumns: ["id"]
          },
        ]
      }
      notificaciones: {
        Row: {
          created_at: string
          deleted_at: string | null
          estado: string
          grupo: string
          id: string
          objeto_id: string
          objeto_tipo: string
          titulo: string
          updated_at: string
          user_id: string
          vencimiento: string | null
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          grupo: string
          id?: string
          objeto_id: string
          objeto_tipo: string
          titulo: string
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          grupo?: string
          id?: string
          objeto_id?: string
          objeto_tipo?: string
          titulo?: string
          updated_at?: string
          user_id?: string
          vencimiento?: string | null
        }
        Relationships: []
      }
      prestamo_pagos: {
        Row: {
          capital_centimos: number
          created_at: string
          deleted_at: string | null
          fecha: string
          id: string
          importe_centimos: number
          interes_centimos: number
          nota: string | null
          prestamo_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          capital_centimos?: number
          created_at?: string
          deleted_at?: string | null
          fecha?: string
          id?: string
          importe_centimos: number
          interes_centimos?: number
          nota?: string | null
          prestamo_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          capital_centimos?: number
          created_at?: string
          deleted_at?: string | null
          fecha?: string
          id?: string
          importe_centimos?: number
          interes_centimos?: number
          nota?: string | null
          prestamo_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestamo_pagos_prestamo_id_fkey"
            columns: ["prestamo_id"]
            isOneToOne: false
            referencedRelation: "prestamos"
            referencedColumns: ["id"]
          },
        ]
      }
      prestamo_tranches: {
        Row: {
          created_at: string
          deleted_at: string | null
          fecha: string
          id: string
          importe_nuevo_centimos: number
          interes_cobrado: boolean
          interes_devengado_centimos: number
          nuevo_saldo_centimos: number
          prestamo_id: string
          saldo_anterior_centimos: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          fecha?: string
          id?: string
          importe_nuevo_centimos: number
          interes_cobrado?: boolean
          interes_devengado_centimos?: number
          nuevo_saldo_centimos: number
          prestamo_id: string
          saldo_anterior_centimos: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          fecha?: string
          id?: string
          importe_nuevo_centimos?: number
          interes_cobrado?: boolean
          interes_devengado_centimos?: number
          nuevo_saldo_centimos?: number
          prestamo_id?: string
          saldo_anterior_centimos?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestamo_tranches_prestamo_id_fkey"
            columns: ["prestamo_id"]
            isOneToOne: false
            referencedRelation: "prestamos"
            referencedColumns: ["id"]
          },
        ]
      }
      prestamos: {
        Row: {
          capital_inicial_centimos: number
          contrato_texto: string | null
          created_at: string
          cuota_centimos: number | null
          deleted_at: string | null
          estado: string
          fecha_inicio: string
          garantia_descripcion: string | null
          garantia_fotos: Json | null
          garantia_valor_estimado_centimos: number | null
          id: string
          interes_mensual_pct: number | null
          interes_total_centimos: number | null
          modalidad: string
          persona: string
          saldo_vivo_centimos: number
          updated_at: string
          user_id: string
        }
        Insert: {
          capital_inicial_centimos: number
          contrato_texto?: string | null
          created_at?: string
          cuota_centimos?: number | null
          deleted_at?: string | null
          estado?: string
          fecha_inicio?: string
          garantia_descripcion?: string | null
          garantia_fotos?: Json | null
          garantia_valor_estimado_centimos?: number | null
          id?: string
          interes_mensual_pct?: number | null
          interes_total_centimos?: number | null
          modalidad: string
          persona: string
          saldo_vivo_centimos: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          capital_inicial_centimos?: number
          contrato_texto?: string | null
          created_at?: string
          cuota_centimos?: number | null
          deleted_at?: string | null
          estado?: string
          fecha_inicio?: string
          garantia_descripcion?: string | null
          garantia_fotos?: Json | null
          garantia_valor_estimado_centimos?: number | null
          id?: string
          interes_mensual_pct?: number | null
          interes_total_centimos?: number | null
          modalidad?: string
          persona?: string
          saldo_vivo_centimos?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      salud_registros: {
        Row: {
          created_at: string
          deleted_at: string | null
          deporte: boolean | null
          energia_nivel: number | null
          fecha: string
          habitos: Json | null
          id: string
          momento: string
          notas: string | null
          peso_kg: number | null
          sueno_horas: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deporte?: boolean | null
          energia_nivel?: number | null
          fecha?: string
          habitos?: Json | null
          id?: string
          momento: string
          notas?: string | null
          peso_kg?: number | null
          sueno_horas?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deporte?: boolean | null
          energia_nivel?: number | null
          fecha?: string
          habitos?: Json | null
          id?: string
          momento?: string
          notas?: string | null
          peso_kg?: number | null
          sueno_horas?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      san_grupos: {
        Row: {
          created_at: string
          cuota_centimos: number
          deleted_at: string | null
          estado: string
          id: string
          nombre: string
          organizador_participa: boolean
          periodicidad: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          cuota_centimos: number
          deleted_at?: string | null
          estado?: string
          id?: string
          nombre: string
          organizador_participa?: boolean
          periodicidad?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          cuota_centimos?: number
          deleted_at?: string | null
          estado?: string
          id?: string
          nombre?: string
          organizador_participa?: boolean
          periodicidad?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      san_movimientos: {
        Row: {
          created_at: string
          deleted_at: string | null
          estado: string
          id: string
          importe_centimos: number
          participante_id: string
          periodo: string
          san_id: string
          tipo: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          id?: string
          importe_centimos: number
          participante_id: string
          periodo: string
          san_id: string
          tipo: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          estado?: string
          id?: string
          importe_centimos?: number
          participante_id?: string
          periodo?: string
          san_id?: string
          tipo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "san_movimientos_participante_id_fkey"
            columns: ["participante_id"]
            isOneToOne: false
            referencedRelation: "san_participantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "san_movimientos_san_id_fkey"
            columns: ["san_id"]
            isOneToOne: false
            referencedRelation: "san_grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      san_participantes: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          nombre: string
          orden_turno: number
          san_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          nombre: string
          orden_turno: number
          san_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          nombre?: string
          orden_turno?: number
          san_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "san_participantes_san_id_fkey"
            columns: ["san_id"]
            isOneToOne: false
            referencedRelation: "san_grupos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
