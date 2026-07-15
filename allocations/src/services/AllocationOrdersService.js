(function() {
    angular
        .module('allocations.core')
        .factory('allocationOrdersService', AllocationOrdersService);

    function AllocationOrdersService($http, allocationOrdersModel) {

    	var service = {
            getMemberOrders: getMemberOrders,
            selectAll: selectAll,
            selectOne: selectOne,
            findSelectedItems: findSelectedItems,
            processOrders: processOrders
        };
    	var urlBase = '/api/allocations';

        return service;

        function getMemberOrders(allocationID, onlyCompleted, loadInBackground) {
            var data = {
                'allocationID': allocationID,
                'onlyCompleted': onlyCompleted,
                'loadInBackground': (typeof loadInBackground !== 'undefined') ? loadInBackground : false
            };
            return $http
                .get(urlBase + '?method=getMemberOrders', {params:data})
                .then(function(response) {
                    allocationOrdersModel.orders = response.data;
                    return response.data;
                })
        };

        function selectAll(areAllSelected, selectedItems) {
            for (var id in selectedItems) {
                if (selectedItems.hasOwnProperty(id)) {
                    selectedItems[id] = areAllSelected;
                }
            }
        };

        function selectOne(selectedItems) {
            for (var id in selectedItems) {
                if (selectedItems.hasOwnProperty(id)) {
                    if(! selectedItems[id]) {
                        return false;
                    }
                }
            }

            return true;
        };

        function findSelectedItems(allItems) {
            var selectedItems = [];

            for (var id in allItems) {
                if (allItems.hasOwnProperty(id) && allItems[id]) {
                    selectedItems.push(id);
                }
            }

            return selectedItems;
        };

        function processOrders(allocationID, orders) {
            var data = {
                'loadInBackground': false,
                'allocationID': allocationID,
                'cartIDs': orders
            };
            return $http.post(urlBase + '?method=processOrders', data);
        };
    }
})();
