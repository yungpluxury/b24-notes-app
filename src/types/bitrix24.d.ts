declare global {
  interface Window {
    BX24: {
      init: (callback: () => void) => void
      callMethod: (method: string, params: any, callback?: (result: any) => void) => Promise<any>
      getAuth: () => { user_id: number }
      installFinish: () => void
    }
  }
}

export {}
