export default {
  setAlertColor: () => {
    if (typeof appsmith.store.alertcolor === "undefined") {
      storeValue("alertcolor", 1);  // Imposta alertcolor a 1 se undefined
    }
  }
};
