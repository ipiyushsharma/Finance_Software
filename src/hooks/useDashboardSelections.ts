// useDashboardSelections - removed as per requirement



export const useDashboardSelections = () => {
  return {
    plants: [],
    location: '',
    setLocation: () => {},
    periodFrom: '',
    setPeriodFrom: () => {},
    periodTo: '',
    setPeriodTo: () => {},
    reporting: '',
    setReporting: () => {},
    loading: false,
    saving: false,
    error: null,
    successMsg: null,
    handleSave: () => {},
    periodValid: true,
  }
}