(function() {
    angular
        .module('allocations.view-orders')
        .controller('MembersWithOrdersController', MembersWithOrdersController);

    function MembersWithOrdersController($q, $filter, $rootScope, $scope,
        DTOptionsBuilder, DTColumnBuilder, allocationMembersService, allocationsModel) {

        var vm = this;

        vm.dtInstance = {};

        vm.dtOptions = DTOptionsBuilder
            .fromFnPromise(function() {
                // return empty promise - data will be delivered when we have a batch
                return $q.when({});
            })
            .withPaginationType('full_numbers')
            .withOption('order', [1, 'asc'])
            .withOption('drawCallback', function() {
                $rootScope.$broadcast('datatable_redrawn');
            });

        vm.dtColumns = [
            DTColumnBuilder.newColumn('firstname').withTitle('First Name'),
            DTColumnBuilder.newColumn('lastname').withTitle('Last Name'),
            DTColumnBuilder.newColumn('city').withTitle('City'),
            DTColumnBuilder.newColumn('state').withTitle('State'),
            DTColumnBuilder.newColumn('phone').withTitle('Phone'),
            DTColumnBuilder.newColumn('canorder').withTitle('Can Re-Order'),
            DTColumnBuilder
                .newColumn('actions')
                .withTitle('Actions')
                .renderWith(function(data, type, full) {
                    var customizedLink = '';

                    if (full.hascustomizedrows > 0) {
                        customizedLink = '<a class="red opentab" data-global-tab-title="Members" data-tab-title="Edit ' + full.firstname + ' ' + full.lastname + '" href="/members/edit?memberid=' + full.memberid + '#allocations" title="Edit this members allocation"><i class="fa fa-wrench bigger-130"></i></a>';
                    }

                    return '<div class="visible-md visible-lg hidden-sm hidden-xs action-buttons"><a class="green opentab" data-global-tab-title="Members" data-tab-title="Edit ' + full.firstname + ' ' + full.lastname + '" href="/members/edit?memberid=' + full.memberid + '" title="Edit this member"><i class="fa fa-pencil bigger-130"></i></a>' + customizedLink + '</div><div class="visible-xs visible-sm hidden-md hidden-lg"><div class="inline position-relative"><button class="btn btn-minier btn-yellow dropdown-toggle" data-toggle="dropdown"><i class="fa fa-caret-down icon-only bigger-120"></i></button><ul class="dropdown-menu dropdown-only-icon dropdown-yellow pull-right dropdown-caret dropdown-close"><a class="green opentab" data-global-tab-title="Members" data-tab-title="Edit ' + full.firstname + ' ' + full.lastname + '" href="/members/edit?memberid=' + full.memberid + '" title="Edit this member"><i class="fa fa-pencil bigger-130"></i></a>' + customizedLink + '</ul></div></div>';
                })
                .notSortable()
        ];

        $scope.$on('allocation_load_orders', function() {
            if (vm.dtInstance.changeData != undefined &&
                allocationsModel.currentallocation.allocationid.length > 0) {

                vm.dtInstance.changeData(function() {
                    return allocationMembersService.getMembersWithOrders(
                        allocationsModel.currentallocation.allocationid
                    );
                });
            }
        });

    }
})();
