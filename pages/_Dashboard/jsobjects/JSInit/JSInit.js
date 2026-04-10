export default {
  setAlertColor: () => {
    switch (appsmith.store.alertColor) {
      case undefined:
        storeValue('alertcolor', 1);  // Se alertColor è undefined, imposta alertcolor = 1
        break;
      case 3:
        storeValue('alertcolor', 0);  // Se alertColor è 3, imposta alertcolor = 0
        break;
      default:
        storeValue('alertcolor', appsmith.store.alertColor + 1);  // Altrimenti, incrementa alertColor di 1
        break;
    }
  }
};