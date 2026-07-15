(function() {
    angular
        .module('allocations.finalize-allocation')
        .controller('FinalizeAllocationController', FinalizeAllocationController);

    function FinalizeAllocationController($scope, $rootScope, $q, DTOptionsBuilder,
        DTColumnBuilder, allocationOrdersService, allocationsService, allocationsModel) {

        var vm = this;

        // functions
        vm.isNumber = angular.isNumber;
        // data
        vm.dtInstance = {};
        vm.currentAllocation = {};
        vm.stats = {};
        vm.message = '';

        vm.dtOptions = DTOptionsBuilder
            .fromFnPromise(function() {
                // return empty promise - data will be delivered when we have a batch
                return $q.when({});
            })
            .withPaginationType('simple_numbers')
            .withOption('order', [0, 'desc'])
            .withOption('bInfo', false);

        vm.dtColumns = [
            DTColumnBuilder.newColumn('ordernumber').withTitle('Order #'),
            DTColumnBuilder
                .newColumn('firstname')
                .withTitle('First Name'),
            DTColumnBuilder
                .newColumn('lastname')
                .withTitle('Last Name'),
            DTColumnBuilder
                .newColumn('actions')
                .withTitle('Actions')
                .renderWith(function(data, type, full) {
                    return '<a class="green opentab" data-global-tab-title="Orders" data-tab-title="View Order #' + full.ordernumber + '" href="/store/orders/view?cartid=' + full.cartid + '" title="View this order"><i class="fa fa-search bigger-130 brand-accent"></i></a>';
                })
                .notSortable()
        ];

        $scope.$on('allocation_orders_processed', function(e, args) {
            vm.currentAllocation = allocationsModel.currentallocation;

            allocationsService.getStats(args.allocationID).then(function(stats) {
                vm.stats = stats;
            });

            if (vm.dtInstance.changeData != undefined &&
                args.allocationID.length > 0) {

                vm.dtInstance.changeData(function() {
                    return allocationOrdersService.getMemberOrders(
                        args.allocationID,
                        true,
                        true
                    );
                });
            }
        });
    }
})();
