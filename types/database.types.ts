export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type AppTable<Row, Insert, Update> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_positions: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: number
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: number
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: number
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      car: {
        Row: {
          address: string
          company_name: string
          created_at: string | null
          id: number
          notes: string | null
          order_number: number
          pallet_count: number
          quantity_ml: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          company_name: string
          created_at?: string | null
          id?: number
          notes?: string | null
          order_number?: number
          pallet_count?: number
          quantity_ml?: string
          status?: string | null
        }
        Update: {
          address?: string
          company_name?: string
          created_at?: string | null
          id?: number
          notes?: string | null
          order_number?: number
          pallet_count?: number
          quantity_ml?: string
          status?: string | null
        }
        Relationships: []
      }
      car_items: {
        Row: {
          bottles_per_package: number
          car_id: number
          created_at: string | null
          id: number
          product_name: string
          quality_ml: number
          quantity: number
        }
        ComputedFields: never
        Insert: {
          bottles_per_package?: number
          car_id: number
          created_at?: string | null
          id?: number
          product_name: string
          quality_ml: number
          quantity: number
        }
        Update: {
          bottles_per_package?: number
          car_id?: number
          created_at?: string | null
          id?: number
          product_name?: string
          quality_ml?: number
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "car_items_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "car"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          company_name: string
          id: number
        }
        ComputedFields: never
        Insert: {
          company_name: string
          id?: never
        }
        Update: {
          company_name?: string
          id?: never
        }
        Relationships: []
      }
      departments: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
        }
        Update: {
          id?: never
          name?: string
        }
        Relationships: []
      }
      doctor: {
        Row: {
          id: number
          image_url: string | null
          job_title: string | null
          name: string
          salary: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          image_url?: string | null
          job_title?: string | null
          name: string
          salary?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: number
          image_url?: string | null
          job_title?: string | null
          name?: string
          salary?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      employee_positions: {
        Row: {
          created_at: string
          employee_id: number
          id: number
          position_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: number
          id?: number
          position_id: number
        }
        Update: {
          created_at?: string
          employee_id?: number
          id?: number
          position_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "employee_positions_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_positions_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "admin_positions"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          address: string | null
          box: number | null
          department_id: number
          employee_number: string | null
          holiday: number | null
          id: number
          image: string | null
          job_title: string | null
          name: string | null
          national_id: string | null
          penalties_count: number | null
          phone: string | null
          role: string | null
          shift_id: number | null
          status: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          box?: number | null
          department_id: number
          employee_number?: string | null
          holiday?: number | null
          id?: number
          image?: string | null
          job_title?: string | null
          name?: string | null
          national_id?: string | null
          penalties_count?: number | null
          phone?: string | null
          role?: string | null
          shift_id?: number | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string | null
          box?: number | null
          department_id?: number
          employee_number?: string | null
          holiday?: number | null
          id?: number
          image?: string | null
          job_title?: string | null
          name?: string | null
          national_id?: string | null
          penalties_count?: number | null
          phone?: string | null
          role?: string | null
          shift_id?: number | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      glass_products: {
        Row: {
          bottle_balance: number | null
          bottle_price: number
          bottles_per_pallet: number
          created_at: string | null
          glass_type: string
          id: string
          name: string
          pallet_balance: number
          rows_per_pallet: number
          total_bottles_value: number
          updated_at: string
          weight: string
        }
        ComputedFields: never
        Insert: {
          bottle_balance?: never
          bottle_price?: number
          bottles_per_pallet: number
          created_at?: string | null
          glass_type: string
          id?: string
          name: string
          pallet_balance?: number
          rows_per_pallet: number
          total_bottles_value?: number
          updated_at?: string
          weight: string
        }
        Update: {
          bottle_balance?: never
          bottle_price?: number
          bottles_per_pallet?: number
          created_at?: string | null
          glass_type?: string
          id?: string
          name?: string
          pallet_balance?: number
          rows_per_pallet?: number
          total_bottles_value?: number
          updated_at?: string
          weight?: string
        }
        Relationships: []
      }
      holidays: {
        Row: {
          employee_id: number | null
          end_date: string | null
          id: number
          reason: string | null
          start_date: string | null
          status: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          employee_id?: number | null
          end_date?: string | null
          id?: never
          reason?: string | null
          start_date?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          employee_id?: number | null
          end_date?: string | null
          id?: never
          reason?: string | null
          start_date?: string | null
          status?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "holidays_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_transactions: {
        Row: {
          bottle_quantity: number
          created_at: string
          id: number
          pallet_quantity: number
          product_id: string
          source_storage_id: number
        }
        ComputedFields: never
        Insert: {
          bottle_quantity?: number
          created_at?: string
          id?: number
          pallet_quantity?: number
          product_id: string
          source_storage_id: number
        }
        Update: {
          bottle_quantity?: number
          created_at?: string
          id?: number
          pallet_quantity?: number
          product_id?: string
          source_storage_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "glass_products"
            referencedColumns: ["id"]
          },
        ]
      }
      new_storage: {
        Row: {
          address: string
          company_name: string
          created_at: string | null
          id: number
          loaded_at: string | null
          notes: string | null
          order_number: number
          pallet_count: number
          quantity_ml: string
          source_car_id: number
          status: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          company_name: string
          created_at?: string | null
          id?: number
          loaded_at?: string | null
          notes?: string | null
          order_number?: number
          pallet_count?: number
          quantity_ml?: string
          source_car_id: number
          status?: string | null
        }
        Update: {
          address?: string
          company_name?: string
          created_at?: string | null
          id?: number
          loaded_at?: string | null
          notes?: string | null
          order_number?: number
          pallet_count?: number
          quantity_ml?: string
          source_car_id?: number
          status?: string | null
        }
        Relationships: []
      }
      new_storage_items: {
        Row: {
          bottles_per_package: number
          created_at: string | null
          id: number
          product_name: string
          quality_ml: number
          quantity: number
          source_item_id: number
          storage_id: number
        }
        ComputedFields: never
        Insert: {
          bottles_per_package?: number
          created_at?: string | null
          id?: number
          product_name: string
          quality_ml: number
          quantity: number
          source_item_id: number
          storage_id: number
        }
        Update: {
          bottles_per_package?: number
          created_at?: string | null
          id?: number
          product_name?: string
          quality_ml?: number
          quantity?: number
          source_item_id?: number
          storage_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "new_storage_items_storage_id_fkey"
            columns: ["storage_id"]
            isOneToOne: false
            referencedRelation: "new_storage"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          content: string | null
          created_at: string | null
          department_id: number | null
          employee_id: number | null
          expires_at: string | null
          id: number
          shift_id: number | null
          target_type: string | null
          text: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string | null
          department_id?: number | null
          employee_id?: number | null
          expires_at?: string | null
          id?: number
          shift_id?: number | null
          target_type?: string | null
          text?: string
          title: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          department_id?: number | null
          employee_id?: number | null
          expires_at?: string | null
          id?: number
          shift_id?: number | null
          target_type?: string | null
          text?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_orders_department"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_orders_employee"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_orders_shifts"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      penalties: {
        Row: {
          amount: number | null
          created_at: string | null
          employee_id: number
          id: number
          penalty_date: string
          reason: string
          Side: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string | null
          employee_id: number
          id?: number
          penalty_date: string
          reason: string
          Side?: string | null
          status?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string | null
          employee_id?: number
          id?: number
          penalty_date?: string
          reason?: string
          Side?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_employee"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      product_inventory: {
        Row: {
          bottle_price: number
          product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bottle_price?: number
          product_id: string
          updated_at?: string
        }
        Update: {
          bottle_price?: number
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_inventory_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "glass_products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_storage: {
        Row: {
          created_at: string
          id: number
          location_id: number
          note: string | null
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          location_id: number
          note?: string | null
          product_id: string
        }
        Update: {
          created_at?: string
          id?: number
          location_id?: number
          note?: string | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_storage_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "storage_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_storage_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "glass_products"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_details: {
        Row: {
          employee_id: number | null
          employee_name: string | null
          id: number
          total_salary: number | null
        }
        ComputedFields: never
        Insert: {
          employee_id?: number | null
          employee_name?: string | null
          id?: never
          total_salary?: number | null
        }
        Update: {
          employee_id?: number | null
          employee_name?: string | null
          id?: never
          total_salary?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "salary_details_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_items: {
        Row: {
          employee_id: number
          employee_name: string
          id: number
          "الراتب الأساسي": number
          "بدل الانتقال": number
          "المكافأة": number
          "التأمين": number
          "الضرائب": number
          "الغياب": number
          "بدل حركة": number | null
        }
        ComputedFields: never
        Insert: {
          employee_id: number
          employee_name: string
          id?: number
          "الراتب الأساسي"?: number
          "بدل الانتقال"?: number
          "المكافأة"?: number
          "التأمين"?: number
          "الضرائب"?: number
          "الغياب"?: number
          "بدل حركة"?: number | null
        }
        Update: {
          employee_id?: number
          employee_name?: string
          id?: number
          "الراتب الأساسي"?: number
          "بدل الانتقال"?: number
          "المكافأة"?: number
          "التأمين"?: number
          "الضرائب"?: number
          "الغياب"?: number
          "بدل حركة"?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "salary_items_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          id: number
          name: string
          text: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          name: string
          text?: string | null
        }
        Update: {
          id?: number
          name?: string
          text?: string | null
        }
        Relationships: []
      }
      storage_locations: {
        Row: {
          created_at: string
          description: string | null
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: number
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: number
          name?: string
        }
        Relationships: []
      }
      system_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waiting_car_items: {
        Row: {
          bottles_per_package: number | null
          created_at: string | null
          id: number
          product_name: string | null
          quality_ml: number | null
          quantity: number | null
          source_item_id: number
          waiting_car_id: number
        }
        ComputedFields: never
        Insert: {
          bottles_per_package?: number | null
          created_at?: string | null
          id?: never
          product_name?: string | null
          quality_ml?: number | null
          quantity?: number | null
          source_item_id: number
          waiting_car_id: number
        }
        Update: {
          bottles_per_package?: number | null
          created_at?: string | null
          id?: never
          product_name?: string | null
          quality_ml?: number | null
          quantity?: number | null
          source_item_id?: number
          waiting_car_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "waiting_car_items_waiting_car_id_fkey"
            columns: ["waiting_car_id"]
            isOneToOne: false
            referencedRelation: "waiting_cars"
            referencedColumns: ["id"]
          },
        ]
      }
      waiting_cars: {
        Row: {
          address: string | null
          company_name: string | null
          created_at: string | null
          id: number
          moved_at: string
          notes: string | null
          order_number: number | null
          pallet_count: number | null
          quantity_ml: string | null
          source_car_id: number
          status: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          company_name?: string | null
          created_at?: string | null
          id?: never
          moved_at?: string
          notes?: string | null
          order_number?: number | null
          pallet_count?: number | null
          quantity_ml?: string | null
          source_car_id: number
          status?: string | null
        }
        Update: {
          address?: string | null
          company_name?: string | null
          created_at?: string | null
          id?: never
          moved_at?: string
          notes?: string | null
          order_number?: number | null
          pallet_count?: number | null
          quantity_ml?: string | null
          source_car_id?: number
          status?: string | null
        }
        Relationships: []
      }
      // Proposal-only additions: none of these tables/functions exist in the live schema.
      web_admin_audit_log: AppTable<
        {
          action: string
          actor_user_id: string
          created_at: string
          details: Json
          entity_id: string | null
          entity_type: string
          id: number
        },
        {
          action: string
          actor_user_id?: string
          created_at?: string
          details?: Json
          entity_id?: string | null
          entity_type: string
          id?: number
        },
        never
      >
      admin_position_permissions: AppTable<
        { created_at: string; permission_code: string; position_id: number },
        { created_at?: string; permission_code: string; position_id: number },
        never
      >
      web_employee_position_status: AppTable<
        {
          employee_position_id: number
          is_active: boolean
          updated_at: string
          updated_by: string | null
        },
        {
          employee_position_id: number
          is_active?: boolean
          updated_at?: string
          updated_by?: string | null
        },
        { is_active?: boolean; updated_at?: string; updated_by?: string | null }
      >
      web_permission_catalog: AppTable<
        {
          action: string
          code: string
          is_active: boolean
          label: string
          module_id: string
        },
        {
          action: string
          code: string
          is_active?: boolean
          label: string
          module_id: string
        },
        { action?: string; is_active?: boolean; label?: string; module_id?: string }
      >
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      web_is_system_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      web_my_permissions: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      web_link_employee_by_email: {
        Args: { p_email: string; p_employee_id: number }
        Returns: string
      }
      web_set_holiday_status: {
        Args: { p_holiday_id: number; p_status: string }
        Returns: boolean
      }
      create_car_with_items: {
        Args: {
          p_address: string
          p_company_name: string
          p_created_at: string
          p_items: Json
          p_notes: string
          p_order_number: number
        }
        Returns: number
      }
      delete_waiting_car: {
        Args: { p_waiting_car_id: number }
        Returns: boolean
      }
      get_salary_item_types: {
        Args: Record<PropertyKey, never>
        Returns: {
          column_name: string
          item_type: string
        }[]
      }
      move_car_to_new_storage: { Args: { p_car_id: number }; Returns: number }
      move_car_to_waiting: { Args: { p_car_id: number }; Returns: number }
      move_waiting_car_to_new_storage: {
        Args: { p_waiting_car_id: number }
        Returns: number
      }
      return_waiting_car_to_car: {
        Args: { p_waiting_car_id: number }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
