(function() {
    angular
        .module('allocations.order-template')
        .controller('ItemsController', ItemsController);

    function ItemsController($scope, $rootScope, allocationsModel, allocationItemService, productModel, wineryModel) {
        var vm = this;

        // functions
        vm.displayName = displayName;
        vm.searchProducts = searchProducts;
        vm.filterAllowedTypes = filterAllowedTypes;
        vm.selectProduct = selectProduct;
        vm.clearCurrentProduct = clearCurrentProduct;
        vm.addToAllocation = addToAllocation;
        // data
        vm.productData = productModel;
        vm.productSearchText = '';
        vm.productQuantity = 1;
        vm.addmessage = '';
        vm.currentProductDetail = {};
        vm.catalogProductType = {};

        function displayName(product) {
            return (product.productsku ? product.productsku + " - " : "") + (product.productname);
        };

        function searchProducts(productSearchText) {
            // look for search text in product SKU, product name and product short name
            return function(product) {
                searchTextLower = angular.lowercase(productSearchText);
                return angular.lowercase("" + product.productsku).indexOf(searchTextLower) != -1 ||
                       angular.lowercase(product.productname).indexOf(searchTextLower) != -1;
            }
        };

        function filterAllowedTypes(dataToFilter) {
            // 1st Party Wines/Products, 3rd Party Wines/Products
            var allowedTypes = [
                '6C4560D0-08AD-4D07-AC80-ACF490C85C00',
                'DBB58DC2-65C8-4FCC-BD38-1190FC5B52FA',
                'D1103805-A836-4621-99BB-E04162C228DD',
                'BF9BA00F-2610-4C38-AFCF-AE775224241B'
            ];
            var filteredTypes = [];

            angular.forEach(dataToFilter, function(item, key) {
                if (allowedTypes.indexOf(item.producttypeid) > -1) {
                    filteredTypes.push(item);
                }
            });

            return filteredTypes;
        };

        function selectProduct(selectedProduct) {
            // clear add message
            vm.addmessage = '';

            // clear product search box
            vm.productSearchText = '';

            if (selectedProduct.producttypeid === '16C5A780-712B-4913-9106-8AB312607F70') {
                // disable kits from selection for batches
                vm.addmessage = 'Kits are currently not eligible Allocation Products.';
            } else {
            // set current product to selected product
            productModel.currentProduct = selectedProduct;

            // get product detail for selected product
            productModel.currentProductDetails = [];
            productModel
                .getProductDetail(
                    productModel.currentProduct.productid,
                    wineryModel.currentwinery.state,
                    allocationsModel.currentallocation.allocationid
                ).then(function(productdetails) {
                    productModel.currentProductDetails = productdetails;
                    vm.currentProductDetail = productdetails[0];
                });
            }
        };

        // invoked when using the product tabs to search for products
        function clearCurrentProduct() {
            productModel.currentProduct = {};
            productModel.currentProductDetails = [];
        };

        function addToAllocation(productToAdd, productDetail) {
            vm.addmessage = '';
            var inventoryCount = parseInt(vm.currentProductDetail.productinventory);

            // an inventoryCount < 0 OR an unset out-of-stock option indicates unlimited inventory
            if (vm.currentProductDetail.productoutofstockoptionid.length > 0 &&
                inventoryCount >= 0 &&
                inventoryCount < vm.productQuantity) {

                vm.addmessage = 'This product has insufficient inventory to add ';
                vm.addmessage += vm.productQuantity + ' item(s) to the allocation.';
            } else {
                // add the current product to the batch
                allocationItemService.addToAllocation(
                    allocationsModel.currentallocation.allocationid,
                    productToAdd.productid,
                    productToAdd.producttypeid,
                    productToAdd.productpriceid
                ).then(function() {
                    $rootScope.$broadcast(
                        'allocation_template_updated',
                        {allocationID: allocationsModel.currentallocation.allocationid}
                    );
                });
            }
        };
    }
})();
