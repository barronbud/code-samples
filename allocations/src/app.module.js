(function() {
    angular.module('allocations', [
        'timer',
        'datatables',
        'allocations.core',

        // feature modules
        'allocations.shell',
        'allocations.create-allocation',
        'allocations.order-template',
        'allocations.view-orders',
        'allocations.finalize-allocation'
    ]);

    angular.module('allocations.core', [
        'allocations.oms'
    ]);

    angular.module('allocations.oms', [
        'wineryModule',
        'productModule',
        'stateModule',
        'memberTypeModule'
    ]);

    angular.module('allocations.shell', [
        'allocations.core'
    ]);

    angular.module('allocations.create-allocation', [
        'allocations.core'
    ]);

    angular.module('allocations.order-template', [
        'allocations.core'
    ]);

    angular.module('allocations.view-orders', [
        'allocations.core'
    ]);

    angular.module('allocations.finalize-allocation', [
        'allocations.core'
    ]);
})();
