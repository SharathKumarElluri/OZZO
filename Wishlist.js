
document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    /* =====================================================
       1. ELEMENTS
    ===================================================== */

    const wishlistGrid = document.getElementById("wishlistGrid");
    const wishlistEmpty = document.getElementById("wishlistEmpty");
    const wishlistItemCount = document.getElementById("wishlistItemCount");
    const toolbarCount = document.getElementById("toolbarCount");
    const headerWishlistCount = document.getElementById("headerWishlistCount");
    const cartCount = document.getElementById("cartCount");
    const searchInput = document.getElementById("searchInput");
    const removeAllBtn = document.getElementById("removeAllBtn");
    const shareWishlistBtn = document.getElementById("shareWishlistBtn");
    const sortWishlist = document.getElementById("sortWishlist");

    const sortDropdown = document.getElementById("sortDropdown");
    const sortDropdownToggle = document.getElementById("sortDropdownToggle");
    const sortDropdownMenu = document.getElementById("sortDropdownMenu");
    const sortSelectedText = document.getElementById("sortSelectedText");

    const sortOptions = sortDropdown
        ? sortDropdown.querySelectorAll(".sort-option")
        : [];

    /* =====================================================
       2. STORAGE
    ===================================================== */

    const WISHLIST_KEY = "ozzoWishlist";
    const CART_KEY = "ozzoCart";

    let wishlist = getWishlist();
    let currentFilter = "all";

    /* =====================================================
       3. GET WISHLIST
       No sample products. Empty storage means empty wishlist.
    ===================================================== */

    function getWishlist() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(WISHLIST_KEY) || "[]"
            );

            return Array.isArray(saved) ? saved : [];

        } catch (error) {

            console.warn("Wishlist data could not be read.", error);
            return [];

        }

    }

    /* =====================================================
       4. SAVE WISHLIST
    ===================================================== */

    function saveWishlist() {

        try {

            localStorage.setItem(
                WISHLIST_KEY,
                JSON.stringify(wishlist)
            );

            window.dispatchEvent(
                new CustomEvent("ozzo:wishlist-updated", {
                    detail: { wishlist: wishlist }
                })
            );

        } catch (error) {

            console.error("Could not save wishlist.", error);
            showToast("Unable to save wishlist");

        }

    }

    /* =====================================================
       5. CART FUNCTIONS
    ===================================================== */

    function getCart() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            return Array.isArray(saved) ? saved : [];

        } catch (error) {

            console.warn("Cart data could not be read.", error);
            return [];

        }

    }

    function saveCart(cart) {

        try {

            localStorage.setItem(
                CART_KEY,
                JSON.stringify(cart)
            );

        } catch (error) {

            console.error("Could not save cart.", error);
            showToast("Unable to update cart");

        }

    }

    function getCartCount() {

        return getCart().reduce(function (total, item) {

            return total + (Number(item.quantity) || 1);

        }, 0);

    }

    function updateCartCount() {

        if (cartCount) {
            cartCount.textContent = getCartCount();
        }

    }

    /* =====================================================
       6. ADD TO CART
    ===================================================== */

    function addToCart(product) {

        const cart = getCart();

        const existing = cart.find(function (item) {
            return String(item.id) === String(product.id);
        });

        if (existing) {

            existing.quantity =
                (Number(existing.quantity) || 1) + 1;

        } else {

            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price) || 0,
                mrp: Number(product.mrp) || 0,
                image: product.image || "",
                category: product.category || "general",
                quantity: 1
            });

        }

        saveCart(cart);
        updateCartCount();

        showToast(product.name + " added to bag");

    }

    /* =====================================================
       7. REMOVE SINGLE PRODUCT
    ===================================================== */

    function removeItem(id) {

        wishlist = wishlist.filter(function (item) {
            return String(item.id || item.productId) !== String(id);
        });

        saveWishlist();
        renderWishlist();

        showToast("Item removed from wishlist");

    }

    /* =====================================================
       8. REMOVE ALL PRODUCTS
    ===================================================== */

    if (removeAllBtn) {

        removeAllBtn.addEventListener("click", function () {

            if (!wishlist.length) return;

            const confirmed = window.confirm(
                "Remove all items from your wishlist?"
            );

            if (!confirmed) return;

            wishlist = [];

            saveWishlist();
            renderWishlist();

            showToast("Wishlist cleared");

        });

    }

    /* =====================================================
       9. CATEGORY FILTER
    ===================================================== */

    document.querySelectorAll(".list-option").forEach(function (button) {

        button.addEventListener("click", function () {

            document.querySelectorAll(".list-option").forEach(function (btn) {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            currentFilter = this.dataset.filter || "all";

            renderWishlist();

        });

    });

    /* =====================================================
       10. CUSTOM SORT DROPDOWN
    ===================================================== */

    function closeSortDropdown() {

        if (!sortDropdownMenu || !sortDropdownToggle) return;

        sortDropdownMenu.hidden = true;

        sortDropdownToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }

    if (
        sortDropdown &&
        sortDropdownToggle &&
        sortDropdownMenu &&
        sortWishlist &&
        sortSelectedText
    ) {

        sortDropdownToggle.addEventListener("click", function (event) {

            event.stopPropagation();

            const shouldOpen = sortDropdownMenu.hidden;

            sortDropdownMenu.hidden = !shouldOpen;

            sortDropdownToggle.setAttribute(
                "aria-expanded",
                String(shouldOpen)
            );

        });

        sortOptions.forEach(function (option) {

            option.addEventListener("click", function () {

                const selectedValue = this.dataset.value;
                const selectedLabel = this.textContent.trim();

                sortWishlist.value = selectedValue;
                sortSelectedText.textContent = selectedLabel;

                sortOptions.forEach(function (item) {

                    const selected =
                        item.dataset.value === selectedValue;

                    item.classList.toggle("active", selected);

                    item.setAttribute(
                        "aria-pressed",
                        String(selected)
                    );

                });

                sortWishlist.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                closeSortDropdown();
                sortDropdownToggle.focus();

            });

        });

        document.addEventListener("click", function (event) {

            if (!sortDropdown.contains(event.target)) {
                closeSortDropdown();
            }

        });

        document.addEventListener("keydown", function (event) {

            if (
                event.key === "Escape" &&
                !sortDropdownMenu.hidden
            ) {

                closeSortDropdown();
                sortDropdownToggle.focus();

            }

        });

        const initialOption = Array.from(sortOptions).find(function (option) {
            return option.dataset.value === sortWishlist.value;
        });

        if (initialOption) {

            sortSelectedText.textContent =
                initialOption.textContent.trim();

            sortOptions.forEach(function (option) {

                const selected =
                    option.dataset.value === sortWishlist.value;

                option.classList.toggle("active", selected);

                option.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            });

        }

    }

    /* =====================================================
       11. SORTING
    ===================================================== */

    if (sortWishlist) {

        sortWishlist.addEventListener("change", function () {
            renderWishlist();
        });

    }

    /* =====================================================
       12. SEARCH
    ===================================================== */

    if (searchInput) {

        searchInput.addEventListener("input", function () {
            renderWishlist();
        });

    }

    /* =====================================================
       13. SIDEBAR COUNTS
    ===================================================== */

    function countCategory(category) {

        return wishlist.filter(function (item) {
            return String(item.category || "").toLowerCase() === category;
        }).length;

    }

    function updateSidebarCounts() {

        const allCount = document.getElementById("sidebarAllCount");
        const fashionCount = document.getElementById("sidebarFashionCount");
        const booksCount = document.getElementById("sidebarBooksCount");
        const stationeryCount = document.getElementById("sidebarStationeryCount");
        const padsCount = document.getElementById("sidebarPadsCount");

        if (allCount) allCount.textContent = wishlist.length;
        if (fashionCount) fashionCount.textContent = countCategory("fashion");
        if (booksCount) booksCount.textContent = countCategory("books");
        if (stationeryCount) stationeryCount.textContent = countCategory("stationery");
        if (padsCount) padsCount.textContent = countCategory("pads");

    }

    /* =====================================================
       14. RENDER WISHLIST
    ===================================================== */

    function renderWishlist() {

        if (!wishlistGrid) return;

        wishlistGrid.innerHTML = "";

        const searchValue = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let filtered = wishlist.filter(function (item) {

            const category = String(item.category || "").toLowerCase();

            const matchesCategory =
                currentFilter === "all" ||
                category === currentFilter;

            const matchesSearch =
                String(item.name || "")
                    .toLowerCase()
                    .includes(searchValue);

            return matchesCategory && matchesSearch;

        });

        const sort = sortWishlist
            ? sortWishlist.value
            : "default";

        if (sort === "price-low") {

            filtered.sort(function (a, b) {
                return Number(a.price || 0) - Number(b.price || 0);
            });

        } else if (sort === "price-high") {

            filtered.sort(function (a, b) {
                return Number(b.price || 0) - Number(a.price || 0);
            });

        } else if (sort === "name") {

            filtered.sort(function (a, b) {
                return String(a.name || "").localeCompare(
                    String(b.name || "")
                );
            });

        }

        /* UPDATE COUNTS */

        const total = wishlist.length;

        if (wishlistItemCount) {
            wishlistItemCount.textContent =
                total + (total === 1 ? " item" : " items");
        }

        if (toolbarCount) {
            toolbarCount.textContent =
                filtered.length +
                (filtered.length === 1 ? " item" : " items");
        }

        if (headerWishlistCount) {
            headerWishlistCount.textContent = total;
        }

        updateSidebarCounts();

        /* EMPTY STATE */

        if (filtered.length === 0) {

            wishlistGrid.style.display = "none";

            if (wishlistEmpty) {
                wishlistEmpty.style.display = "flex";
            }

            return;

        }

        wishlistGrid.style.display = "grid";

        if (wishlistEmpty) {
            wishlistEmpty.style.display = "none";
        }

        /* DISPLAY PRODUCTS */

        filtered.forEach(function (product) {

            wishlistGrid.appendChild(
                createWishlistCard(product)
            );

        });

    }

    /* =====================================================
       15. CREATE WISHLIST PRODUCT CARD
    ===================================================== */

    function createWishlistCard(product) {

        const card = document.createElement("article");

        card.className = "wishlist-product";

        const price = Number(product.price) || 0;
        const mrp = Number(product.mrp) || 0;
        const rating = Number(product.rating) || 0;
        const reviews = Number(product.reviews) || 0;

        const discount = mrp > price
            ? Math.round(((mrp - price) / mrp) * 100)
            : 0;

        /* Escape user/product values before inserting HTML */

        function escapeHTML(value) {

            return String(value ?? "").replace(/[&<>"']/g, function (char) {

                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                }[char];

            });

        }

        const productName = escapeHTML(product.name || "OZZO Product");
        const productImage = escapeHTML(product.image || "");
        const productId = escapeHTML(product.id || product.productId || "");
        const categoryLabel = escapeHTML(
            product.categoryLabel || product.category || ""
        );

        card.innerHTML = `
            <div class="wishlist-product-image">

                <img
                    src="${productImage}"
                    alt="${productName}"
                    loading="lazy"
                >

                <span class="saved-label">SAVED</span>

                <button
                    class="remove-wishlist"
                    type="button"
                    title="Remove from wishlist"
                    aria-label="Remove ${productName} from wishlist"
                    data-id="${productId}"
                >
                    <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>

            </div>

            <div class="wishlist-product-details">

                <span class="product-category">
                    ${categoryLabel}
                </span>

                <h3>${productName}</h3>

                <div class="product-rating">

                    <span>
                        ${"★".repeat(Math.max(0, Math.min(5, Math.round(rating))))}
                    </span>

                    <small>${rating} (${reviews})</small>

                </div>

                <div class="product-price">

                    ₹${price}

                    ${
                        discount > 0
                            ? `<del>₹${mrp}</del><em>${discount}% OFF</em>`
                            : ""
                    }

                </div>

                <button
                    class="add-bag-btn"
                    type="button"
                    data-id="${productId}"
                >
                    <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
                    Add to Bag
                </button>

                <button
                    class="view-product-btn"
                    type="button"
                >
                    View Product
                    <span>→</span>
                </button>

            </div>
        `;

        /* REMOVE PRODUCT */

        card.querySelector(".remove-wishlist").addEventListener(
            "click",
            function () {
                removeItem(product.id || product.productId);
            }
        );

        /* ADD TO BAG */

        card.querySelector(".add-bag-btn").addEventListener(
            "click",
            function () {

                addToCart(product);

                const button = this;

                button.innerHTML =
                    '<i class="fa-solid fa-check"></i> Added';

                button.classList.add("added");

                setTimeout(function () {

                    button.innerHTML =
                        '<i class="fa-solid fa-bag-shopping"></i> Add to Bag';

                    button.classList.remove("added");

                }, 1200);

            }
        );

        /* VIEW PRODUCT */

        card.querySelector(".view-product-btn").addEventListener(
            "click",
            function () {

                const params = new URLSearchParams();

                params.set("name", product.name || "");
                params.set("price", price);
                params.set("mrp", mrp);

                if (product.image) {
                    params.set("image", product.image);
                }

                if (product.category) {
                    params.set("category", product.category);
                }

                window.location.href =
                    "../ProductDetails.html?" + params.toString();

            }
        );

        return card;

    }

    /* =====================================================
       16. SHARE WISHLIST
    ===================================================== */

    if (shareWishlistBtn) {

        shareWishlistBtn.addEventListener("click", async function () {

            const shareText = "My OZZO Wishlist";

            if (navigator.share) {

                try {

                    await navigator.share({
                        title: "OZZO Wishlist",
                        text: shareText,
                        url: window.location.href
                    });

                } catch (error) {
                    /* User cancelled sharing */
                }

            } else {

                try {

                    await navigator.clipboard.writeText(
                        window.location.href
                    );

                    showToast("Wishlist link copied");

                } catch (error) {

                    showToast("Unable to copy wishlist link");

                }

            }

        });

    }

    /* =====================================================
       17. TOAST NOTIFICATION
    ===================================================== */

    function showToast(message) {

        const existing = document.querySelector(".wishlist-toast");

        if (existing) {
            existing.remove();
        }

        const toast = document.createElement("div");

        toast.className = "wishlist-toast";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-circle-check";
        icon.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");
        text.textContent = message;

        toast.appendChild(icon);
        toast.appendChild(text);

        document.body.appendChild(toast);

        requestAnimationFrame(function () {
            toast.classList.add("show");
        });

        setTimeout(function () {

            toast.classList.remove("show");

            setTimeout(function () {
                toast.remove();
            }, 250);

        }, 1800);

    }

    /* =====================================================
       18. NEWSLETTER
    ===================================================== */

    const newsletterForm = document.getElementById("newsletterForm");
    const newsletterMessage = document.getElementById("newsletterMessage");

    if (newsletterForm) {

        newsletterForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (newsletterMessage) {
                newsletterMessage.textContent =
                    "Thank you for subscribing!";
            }

            newsletterForm.reset();

        });

    }



/* =====================================================
   GLOBAL WISHLIST BUTTON HANDLER
   Works across Fashion, Tracks, Kids and other pages
===================================================== */

function getCurrentPageCategory() {

    const path = window.location.pathname.toLowerCase();

    if (path.includes("tracks") || path.includes("fashion") || path.includes("kids")) {
        return "fashion";
    }

    if (path.includes("books")) return "books";
    if (path.includes("stationery")) return "stationery";
    if (path.includes("pads")) return "pads";

    return "fashion";
}


function getProductFromCard(button) {

    const card =
        button.closest(".product-item") ||
        button.closest("[data-product-id]") ||
        button.closest(".product-card") ||
        button.closest(".fashion-product-card") ||
        button.closest(".product");

    if (!card) {
        console.error("Wishlist: Product card not found.");
        return null;
    }

    function getNumber(value) {

        if (value === undefined || value === null) return 0;

        const match = String(value)
            .replace(/,/g, "")
            .match(/\d+(?:\.\d+)?/);

        return match ? Number(match[0]) : 0;
    }

    const id =
        card.dataset.productId ||
        card.dataset.id ||
        button.dataset.productId;

    const name =
        card.dataset.name ||
        card.querySelector(
            ".product-title-area h3, .product-info h3, .product-name, h3"
        )?.textContent.trim() ||
        "";

    /* Read price directly from the outer product card */
    const price = getNumber(
        card.dataset.price ||
        card.querySelector(".price")?.textContent
    );

    const mrp = getNumber(
        card.dataset.mrp ||
        card.querySelector(".price del")?.textContent
    );

    const image = card.querySelector(
        ".product-image img, .product-card-image img, img"
    );

    const categoryLabelElement = card.querySelector(
        ".product-title-area span, .product-category"
    );

    const rating = getNumber(card.dataset.rating);
    const reviews = getNumber(card.dataset.reviews);

    if (!id || !name || !price) {

        console.error("Wishlist: Product information is incomplete.", {
            id,
            name,
            price,
            card
        });

        return null;
    }

    return {
        id: String(id),
        name: name,
        price: price,
        mrp: mrp || price,
        image: image ? image.src : "",
        category: getCurrentPageCategory(),
        subcategory: card.dataset.subcategory || "",
        categoryLabel: categoryLabelElement
            ? categoryLabelElement.textContent.trim()
            : "Fashion",
        rating: rating,
        reviews: reviews,
        brand: card.dataset.brand || "OZZO Fashion",
        quantity: 1
    };
}


/* Add/remove products when a heart is clicked */

document.addEventListener("click", function (event) {

    const button = event.target.closest(".wishlist");

    if (!button) return;

    const product = getProductFromCard(button);

    if (!product) return;

    const existingIndex = wishlist.findIndex(function (item) {

        return String(item.id || item.productId) === String(product.id);

    });

    const icon = button.querySelector("i");

    if (existingIndex !== -1) {

        wishlist.splice(existingIndex, 1);

        button.classList.remove("active");

        if (icon) {
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");
        }

        showToast("Removed from wishlist");

    } else {

        wishlist.push(product);

        button.classList.add("active");

        if (icon) {
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");
        }

        showToast("Added to wishlist");

    }

    saveWishlist();

    updateSidebarCounts();
    renderWishlist();

});

/* Restore saved heart states when a product page loads */

function syncProductHeartButtons() {

    document.querySelectorAll(".wishlist").forEach(function (button) {

        const product = getProductFromCard(button);

        if (!product) return;

        const isSaved = wishlist.some(function (item) {

            return String(item.id || item.productId) === String(product.id);

        });

        button.classList.toggle("active", isSaved);

        const icon = button.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-solid", isSaved);
            icon.classList.toggle("fa-regular", !isSaved);
        }

    });

}

syncProductHeartButtons();


    /* =====================================================
       19. SYNC WITH GLOBAL WISHLIST
    ===================================================== */

    window.addEventListener("storage", function (event) {

        if (event.key === WISHLIST_KEY) {

            wishlist = getWishlist();
            renderWishlist();

        }

    });

    window.addEventListener("ozzo:wishlist-updated", function () {

        wishlist = getWishlist();
        renderWishlist();

    });

    /* =====================================================
       20. INITIALIZATION
    ===================================================== */

    updateCartCount();
    renderWishlist();

});
