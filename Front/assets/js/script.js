"use strict";

let table = document.querySelector(".data-table");
let currentCategoryId = null;

function loadCategories() {
    fetch('https:localhost:7058/api/admin/Category/GetAll')
        .then(response => response.json())
        .then(categories => {
            let str = "";
            categories.forEach(category => {
                str += `
                    <tr>
                        <td>${category.id}</td>
                        <td class="category-name">${category.name}</td>
                        <td>
                            <button class="btn btn-primary edit-category" data-id="${category.id}">Edit</button>
                            <button class="btn btn-danger delete-category" data-id="${category.id}">Delete</button>
                        </td>
                    </tr>
                `;
            });
            table.innerHTML = str;
        });
}

loadCategories();

document.getElementById('saveCategory').addEventListener('click', () => {
    const categoryName = document.getElementById('categoryName').value;

    if (!categoryName) {
        Swal.fire({
            title: "Error!",
            text: "Please enter a category name.",
            icon: "error"
        });
        return;
    }

    if (currentCategoryId) {
        fetch(`https://localhost:7058/api/admin/Category/Edit/${currentCategoryId}`, {
            method: 'PUT',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: categoryName })
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.text();
            })
            .then(() => {
                Swal.fire({
                    title: "Good job!",
                    text: "Category updated successfully!",
                    icon: "success"
                });

                const row = document.querySelector(`button[data-id='${currentCategoryId}']`).closest('tr');
                row.querySelector('td:nth-child(2)').textContent = categoryName;

                document.getElementById('categoryForm').reset();
                const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
                modal.hide();

                currentCategoryId = null;
                document.getElementById('saveCategory').textContent = 'Save Category';
            })
            .catch(error => {
                console.error('Error:', error);
                Swal.fire({
                    title: "Error!",
                    text: `Edit metodu islemir muellim. ${error.message}`,
                    icon: "error"
                });
            });
    } else {
        fetch('https://localhost:7058/api/admin/Category/Create', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: categoryName })
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.text();
            })
            .then(() => {
                Swal.fire({
                    title: "Good job!",
                    text: "Category created successfully!",
                    icon: "success"
                });

                loadCategories();

                document.getElementById('categoryForm').reset();
                const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
                modal.hide();
            })
            .catch(error => {
                console.error('Error:', error);
                Swal.fire({
                    title: "Error!",
                    text: "Failed to create category.",
                    icon: "error"
                });
            });
    }
});

document.querySelector('.data-table').addEventListener('click', (event) => {
    if (event.target.classList.contains('delete-category')) {
        const categoryId = event.target.getAttribute('data-id');

        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "No, cancel!"
        }).then((result) => {
            if (result.isConfirmed) {
                fetch(`https://localhost:7058/api/admin/Category/Delete/${categoryId}`, {
                    method: 'DELETE',
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                        return response.text();
                    })
                    .then(() => {
                        Swal.fire({
                            title: "Deleted!",
                            text: "Category has been deleted.",
                            icon: "success"
                        });

                        event.target.closest('tr').remove();
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        Swal.fire({
                            title: "Error!",
                            text: "Failed to delete category.",
                            icon: "error"
                        });
                    });
            }
        });
    }

    if (event.target.classList.contains('edit-category')) {
        const categoryId = event.target.getAttribute('data-id');
        const categoryName = event.target.closest('tr').querySelector('td:nth-child(2)').textContent;

        document.getElementById('categoryName').value = categoryName;
        
        currentCategoryId = categoryId;
        const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
        modal.show();

        document.getElementById('saveCategory').textContent = 'Update Category';
    }
});
