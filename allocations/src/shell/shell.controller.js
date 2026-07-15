(function() {
    angular
        .module('allocations.shell')
        .controller('ShellController', ShellController);

    function ShellController($scope, allocationsModel) {
        var vm = this;

        vm.next = next;
        vm.previous = previous;

        vm.allocation = {};

        $scope.$on('allocation_data_loaded', function(e, args) {
            vm.allocation = allocationsModel.currentallocation;
        });

        function next(pageNum) {
            $('#allocations-wizard').wizard('selectedItem', {step: pageNum});
        };

        function previous(pageNum) {
            $('#allocations-wizard').wizard('selectedItem', {step: pageNum});
        };
    }
})();
