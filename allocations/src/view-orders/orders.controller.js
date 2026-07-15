(function() {
    angular
        .module('allocations.view-orders')
        .controller('OrdersController', OrdersController);

    function OrdersController($q, $rootScope, $scope, $compile, $filter,
        $interval, DTOptionsBuilder, DTColumnBuilder, allocationOrdersService,
        allocationsModel) {

        var vm = this;

        // functions
        vm.selectOne = selectOne;
        vm.processOrdersForMembers = processOrdersForMembers;

        // data
        vm.dtInstance = {};
        vm.allOrdersSelected = false;
        vm.eligibleOrders = [];
        vm.allocationOrdersService = allocationOrdersService;
        vm.message = '';

        $scope.$on('select_all_members', function() {
            vm.allOrdersSelected = ! vm.allOrdersSelected;

            allocationOrdersService.selectAll(vm.allOrdersSelected, vm.eligibleMembers);
        });

        $scope.$on('allocation_load_orders', function() {
            if (vm.dtInstance.changeData != undefined &&
                allocationsModel.currentallocation.allocationid.length > 0) {

                vm.dtInstance.changeData(function() {
                    return allocationOrdersService.getMemberOrders(
                        allocationsModel.currentallocation.allocationid,
                        false
                    );
                });

                $rootScope.$broadcast(
                    'allocation_orders_processed',
                    {allocationID: allocationsModel.currentallocation.allocationid}
                );
            }
        });

        function selectOne(selectedItems) {
            vm.allOrdersSelected = allocationOrdersService.selectOne(selectedItems);
        };

        function processOrdersForMembers(selectedOrderIDs) {
            var selectedOrders = (selectedOrderIDs == undefined) ?
                                  allocationOrdersService.findSelectedItems(vm.eligibleOrders) :
                                  [selectedOrderIDs];

            if (selectedOrders.length > 0) {
                allocationOrdersService.processOrders(
                    allocationsModel.currentallocation.allocationid,
                    selectedOrders
                ).then(function() {
                    vm.dtInstance.changeData(function() {
                        return allocationOrdersService.getMemberOrders(
                            allocationsModel.currentallocation.allocationid,
                            false
                        );
                    });

                    $rootScope.$broadcast(
                        'allocation_orders_processed',
                        {allocationID: allocationsModel.currentallocation.allocationid}
                    );
                });
            }
        };

        vm.dtOptions = DTOptionsBuilder
                            .fromFnPromise(function() {
                                // return empty promise - data will be delivered when we have a batch
                                return $q.when({});
                            })
                            .withPaginationType('full_numbers')
                            .withOption('order', [1, 'desc'])
                            .withOption('createdRow', function(row, data, dataIndex) {
                                // Recompiling so we can bind Angular directive to the DT
                                $compile(angular.element(row).contents())($scope);
                            })
                            .withOption('headerCallback', function(header) {
                                if (! $scope.headerCompiled) {
                                    // Use this headerCompiled field to only compile header once
                                    $scope.headerCompiled = true;
                                    $compile(angular.element(header).contents())($scope);
                                }
                            })
                            .withOption('drawCallback', function() {
                                $rootScope.$broadcast('datatable_redrawn');
                            });

        vm.dtColumns = [
            DTColumnBuilder
                .newColumn('issaved')
                .withTitle('<input type="checkbox" ng-model="OrdersVM.allOrdersSelected" ng-click="OrdersVM.allocationOrdersService.selectAll(OrdersVM.allOrdersSelected, OrdersVM.eligibleOrders)">')
                .renderWith(function(data, type, full) {
                    // show checkbox if order isn't completed
                    if (full.cartstatusid != '47BC8EEB-9C2E-4232-AC7C-80260B0693C1') {
                        var isSelected = (vm.allOrdersSelected || data)
                        vm.eligibleOrders[full.cartid] = isSelected;

                        return '<input type="checkbox" ng-model="OrdersVM.eligibleOrders[\'' + full.cartid + '\']" ng-click="OrdersVM.selectOne(OrdersVM.eligibleOrders)" ng-checked="' + isSelected + '">';
                    } else {
                        return '';
                    }
                })
                .notSortable(),
            DTColumnBuilder.newColumn('ordernumber').withTitle('Order #'),
            DTColumnBuilder.newColumn('billfirstname').withTitle('Bill First'),
            DTColumnBuilder.newColumn('billlastname').withTitle('Bill Last'),
            DTColumnBuilder.newColumn('shipfirstname').withTitle('Ship First'),
            DTColumnBuilder.newColumn('shiplastname').withTitle('Ship Last'),
            DTColumnBuilder
                .newColumn('ordersubtotal')
                .withTitle('Product Paid')
                .renderWith(function(data, type, full) {
                    return $filter('currency')(data, '$', 2);
                }),
            DTColumnBuilder
                .newColumn('taxes')
                .withTitle('Tax Paid')
                .renderWith(function(data, type, full) {
                    return $filter('currency')(data, '$', 2);
                }),
            DTColumnBuilder
                .newColumn('shipping')
                .withTitle('Shipping Paid')
                .renderWith(function(data, type, full) {
                    return $filter('currency')(data, '$', 2);
                }),
            DTColumnBuilder
                .newColumn('ordertotal')
                .withTitle('Total Due')
                .renderWith(function(data, type, full) {
                    return $filter('currency')(data, '$', 2);
                }),
            DTColumnBuilder.newColumn('cartstutus').withTitle('Status'),
            DTColumnBuilder
                .newColumn('actions')
                .withTitle('Actions')
                .renderWith(function(data, type, full) {
                    var processAction = '';

                    if (full.cartstatusid != '47BC8EEB-9C2E-4232-AC7C-80260B0693C1') {
                        processAction = '<a class="green" ng-click="OrdersVM.processOrdersForMembers(\'' + full.cartid + '\')" title="Process this order"><i class="fa fa-gears bigger-130"></i></a>';
                    }

                    return '<div class="visible-md visible-lg hidden-sm hidden-xs action-buttons"><a class="green opentab" data-global-tab-title="Orders" data-tab-title="Edit Order ' + full.ordernumber + ' for ' + full.firstname + ' ' + full.lastname + '" href="/store/orders/add?cartid=' + full.cartid + '" title="Edit this order"><i class="fa fa-pencil bigger-130"></i></a><a class="green opentab" data-global-tab-title="Orders" data-tab-title="View Order #' + full.ordernumber + '" href="/store/orders/view?cartid=' + full.cartid + '" title="View this order"><i class="fa fa-search bigger-130 brand-accent"></i></a>' + processAction + '</div><div class="visible-xs visible-sm hidden-md hidden-lg"><div class="inline position-relative"><button class="btn btn-minier btn-yellow dropdown-toggle" data-toggle="dropdown"><i class="fa fa-caret-down icon-only bigger-120"></i></button><ul class="dropdown-menu dropdown-only-icon dropdown-yellow pull-right dropdown-caret dropdown-close"><a class="green opentab" data-global-tab-title="Orders" data-tab-title="Edit Order ' + full.ordernumber + ' for ' + full.firstname + ' ' + full.lastname + '" href="/store/orders/add?cartid=' + full.cartid + '" title="Edit this order"><i class="fa fa-pencil bigger-130"></i></a><a class="green opentab" data-global-tab-title="Orders" data-tab-title="View Order #' + full.ordernumber + '" href="/store/orders/view?cartid=' + full.cartid + '" title="View this order"><i class="fa fa-search bigger-130 brand-accent"></i></a>' + processAction + '</ul></div></div>';
                })
                .notSortable()
        ];

    }
})();
