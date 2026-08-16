        // ------------------------------------
        // CONFIG: PASTE GOOGLE SCRIPT URL HERE
        // ------------------------------------
        const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzUwOpzoymp8SEnWRB32YqUaoWa3Io5fF21EWWxXY4ZOII0tkdAT2VqkxU8gwyU_pygsQ/exec"; 
        
        function checkAuth() { return sessionStorage.getItem('isLoggedIn') === 'true'; }

        function updateNavUI() {
            if (checkAuth()) {
                document.querySelectorAll('[data-auth="public"]').forEach(el => { if(el.id === 'nav-login-btn') el.style.setProperty('display', 'none', 'important'); });
                document.querySelectorAll('[data-auth="private"]').forEach(el => { el.style.setProperty('display', 'flex', 'important'); });
            } else {
                document.querySelectorAll('[data-auth="private"]').forEach(el => el.style.setProperty('display', 'none', 'important'));
                const loginBtn = document.getElementById('nav-login-btn');
                if(loginBtn) loginBtn.style.setProperty('display', 'flex', 'important');
            }
        }

        // ==========================================
        // 🌟 GLOBAL CUSTOM POPUP LOGIC
        // ==========================================
        function showCustomAlert(title, message, type = 'info') {
            const overlay = document.getElementById('customAlertOverlay');
            const box = document.getElementById('customAlertBox');
            const icon = document.getElementById('alertIcon');
            const titleEl = document.getElementById('alertTitle');
            
            titleEl.innerText = title;
            document.getElementById('alertMessage').innerText = message;
            
            if(type === 'success') { icon.innerText = 'task_alt'; icon.style.color = '#2ecc71'; titleEl.style.color = '#2ecc71'; }
            else if(type === 'error') { icon.innerText = 'error_outline'; icon.style.color = '#e74c3c'; titleEl.style.color = '#e74c3c'; }
            else { icon.innerText = 'info'; icon.style.color = '#4a6bff'; titleEl.style.color = '#4a6bff'; }
            
            overlay.style.display = 'flex';
            setTimeout(() => { overlay.style.opacity = '1'; box.style.transform = 'translateY(0)'; }, 10);
        }

        function closeCustomAlert() {
            const overlay = document.getElementById('customAlertOverlay');
            const box = document.getElementById('customAlertBox');
            overlay.style.opacity = '0'; box.style.transform = 'translateY(20px)';
            setTimeout(() => { overlay.style.display = 'none'; }, 300);
        }

        function showCustomConfirm(title, message, proceedCallback) {
            const overlay = document.getElementById('customConfirmOverlay');
            const box = document.getElementById('customConfirmBox');
            
            document.getElementById('confirmTitle').innerText = title;
            document.getElementById('confirmMessage').innerText = message;
            
            const cancelBtn = document.getElementById('confirmCancelBtn');
            const proceedBtn = document.getElementById('confirmProceedBtn');
            
            const newCancelBtn = cancelBtn.cloneNode(true);
            const newProceedBtn = proceedBtn.cloneNode(true);
            cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
            proceedBtn.parentNode.replaceChild(newProceedBtn, proceedBtn);
            
            newCancelBtn.onclick = () => {
                overlay.style.opacity = '0'; box.style.transform = 'translateY(20px)';
                setTimeout(() => { overlay.style.display = 'none'; }, 300);
            };
            
            newProceedBtn.onclick = () => {
                overlay.style.opacity = '0'; box.style.transform = 'translateY(20px)';
                setTimeout(() => { overlay.style.display = 'none'; proceedCallback(); }, 300);
            };
            
            overlay.style.display = 'flex';
            setTimeout(() => { overlay.style.opacity = '1'; box.style.transform = 'translateY(0)'; }, 10);
        }

        // --- ACADEMICS TAB LOGIC ---
        function switchTab(evt, tabName) {
            const tabContents = document.querySelectorAll(".tab-content");
            tabContents.forEach(tab => tab.classList.remove("active"));
            const tabBtns = document.querySelectorAll(".tab-btn");
            tabBtns.forEach(btn => btn.classList.remove("active"));
            
            document.getElementById(tabName).classList.add("active");
            evt.currentTarget.classList.add("active");
        }

        let currentSlide = 0; const sliderTrack = document.getElementById('slider-track'); let slideInterval;
        function updateSlider() { sliderTrack.style.transform = `translateX(-${currentSlide * 33.333}%)`; }
        function moveSlide(direction) { currentSlide = (currentSlide + direction + 3) % 3; updateSlider(); resetSliderTimer(); }
        function resetSliderTimer() { clearInterval(slideInterval); slideInterval = setInterval(() => { moveSlide(1); }, 4000); }
        resetSliderTimer(); 

        function toggleMobileMenu() { document.getElementById('top-nav').classList.toggle('show'); }

        function navigateTo(pageId) {
            const privatePages = ['admin-dashboard', 'admission-form-view', 'receipt-download-view', 'database-records-view', 'monthly-fee-view', 'staff-management-menu', 'staff-enrollment-view', 'staff-records-view'];
            if (privatePages.includes(pageId) && !checkAuth()) { 
                showCustomAlert("Restricted Area", "Please login to access this panel.", "error"); 
                pageId = 'login-section'; 
            }
            
            // 👇 NAYA SEO HASH ROUTING 👇
            if (window.location.hash !== '#' + pageId) {
                window.location.hash = pageId; 
            }
            
            sessionStorage.setItem('currentPage', pageId);
            document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
            document.getElementById(pageId).classList.add('active');
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active-link');
                if(btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) btn.classList.add('active-link');
            });
            document.getElementById('top-nav').classList.remove('show');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        async function handleLogin(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value; 
            const pass = document.getElementById('loginPass').value;
            
            if(APPS_SCRIPT_URL === "YOUR_WEB_APP_URL_HERE") { 
                showCustomAlert("Developer Error", "Please paste Apps Script URL in HTML.", "error"); 
                return; 
            }
            
            document.getElementById('loginLoader').style.display = 'block';
            
            try {
                const response = await fetch(APPS_SCRIPT_URL, { 
                    method: 'POST', 
                    body: JSON.stringify({ action: 'login', email: email, password: pass }) 
                });
                const result = await response.json();
                document.getElementById('loginLoader').style.display = 'none';
                
                if (result.status === 'success') {
                    // --- THE CORRECT LOGIN SUCCESS LOGIC ---
                    sessionStorage.setItem('isLoggedIn', 'true');
                    sessionStorage.setItem('authToken', result.token);
                    updateNavUI();
                    document.getElementById('loginEmail').value = '';
                    document.getElementById('loginPass').value = '';
                    showCustomAlert("Access Granted", "Welcome to the Admin Dashboard.", "success");
                    navigateTo('admin-dashboard');
                } else { 
                    showCustomAlert("Access Denied", result.message, "error"); 
                }
            } catch (err) { 
                document.getElementById('loginLoader').style.display = 'none'; 
                showCustomAlert("System Error", "Could not complete login. Please try again.", "error"); 
            }
        }

        function logout() { 
            sessionStorage.removeItem('isLoggedIn'); 
            sessionStorage.removeItem('currentPage'); 
            sessionStorage.removeItem('authToken'); 
            updateNavUI(); 
            showCustomAlert("Logged Out", "Securely logged out.", "success"); 
            navigateTo('home'); 
        }

        document.querySelectorAll('.fee-input').forEach(input => {
            input.addEventListener('input', () => {
                const total = ['adFee', 'bkFee', 'cpFee', 'otFee'].reduce((sum, id) => sum + (parseFloat(document.getElementById(id).value) || 0), 0);
                document.getElementById('totalFee').value = total;
            });
        });

        // ==========================================
        // DOCUMENT UPLOAD SYSTEM ENGINE
        // ==========================================
        
        // Object to store the final Drive URLs of the uploaded documents
        const uploadedDocuments = {
            urlDob: "", urlStuAadhaar: "", urlPhoto: "", urlFatherAadhaar: "", urlMotherAadhaar: ""
        };

        // Helper: Convert File to Base64 for Google Apps Script
        function getBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result.split(',')[1]); // Extract base64 part
                reader.onerror = error => reject(error);
            });
        }

        // Main Async Upload Function triggered when a file is selected
        async function handleAsyncUpload(inputElement, docKey, prefix) {
            const file = inputElement.files[0];
            if (!file) return;

            // UI Update: Switch to "Uploading..." State
            const statusDiv = document.getElementById(`status-${docKey}`);
            const boxDiv = document.getElementById(`box-${docKey}`);
            statusDiv.className = "upload-status status-uploading";
            statusDiv.innerHTML = `<span class="material-icons spinner">autorenew</span> Uploading...`;
            boxDiv.style.borderColor = "#f39c12";

            try {
                const base64Data = await getBase64(file);
                const payload = {
                    action: 'upload_async',
                    token: sessionStorage.getItem('authToken'), // Securing the upload
                    fileData: base64Data,
                    mimeType: file.type,
                    fileName: file.name,
                    prefix: prefix
                };

                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                
                const result = await response.json();

                if (result.status === 'success') {
                    // UI Update: Switch to "Success" State
                    uploadedDocuments[docKey] = result.fileUrl;
                    statusDiv.className = "upload-status status-success";
                    statusDiv.innerHTML = `<span class="material-icons" style="font-size:1.2rem;">task_alt</span> Uploaded`;
                    boxDiv.style.borderColor = "#2ecc71";
                    boxDiv.style.background = "#eafaf1";
                } else {
                    throw new Error(result.message);
                }
            } catch (error) {
                // UI Update: Switch to "Error" State
                statusDiv.className = "upload-status status-error";
                statusDiv.innerHTML = `<span class="material-icons" style="font-size:1.2rem;">error</span> Failed`;
                boxDiv.style.borderColor = "#e74c3c";
                showCustomAlert("Upload Failed", "Could not upload document. Please try again.", "error");
            }
        }

        async function handleAdmissionSubmit(e) {
            e.preventDefault();
            if(!checkAuth()) return;
            document.getElementById('admLoader').style.display = 'block';
            
            const payload = {
                action: 'admission_final', 
                token: sessionStorage.getItem('authToken'),
                studentName: document.getElementById('stuName').value, 
                dob: document.getElementById('stuDob').value,
                fatherName: document.getElementById('fatName').value, 
                motherName: document.getElementById('motName').value,
                mobile: document.getElementById('mobile').value, 
                aadhaar: document.getElementById('aadhaar').value, 
                address: document.getElementById('address').value,
                className: document.getElementById('admClass').value, 
                admissionFee: document.getElementById('adFee').value, 
                bookFee: document.getElementById('bkFee').value,
                computerFee: document.getElementById('cpFee').value, 
                otherFee: document.getElementById('otFee').value, 
                totalFee: document.getElementById('totalFee').value,
                paidFee: document.getElementById('paidFee').value,
                urlDob: uploadedDocuments.urlDob,
                urlStuAadhaar: uploadedDocuments.urlStuAadhaar,
                urlPhoto: uploadedDocuments.urlPhoto,
                urlFatherAadhaar: uploadedDocuments.urlFatherAadhaar,
                urlMotherAadhaar: uploadedDocuments.urlMotherAadhaar
            };
            
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
                const result = await response.json();
                document.getElementById('admLoader').style.display = 'none';
                
                if (result.status === 'success') {
                    showCustomAlert("Admission Successful!", "Student ID: " + result.studentId + "\nGenerating PDF Receipt...", "success");
                    
                    // 1. Generate PDF
                    generatePDFReceipt(payload, result.studentId);
                    
                    // 2. Reset Main Form
                    e.target.reset(); 
                    document.getElementById('totalFee').value = 0; 
                    
                    // 3. Reset Section C Upload Boxes
                    Object.keys(uploadedDocuments).forEach(key => uploadedDocuments[key] = "");
                    document.querySelectorAll('.upload-status').forEach(el => {
                        el.className = 'upload-status status-pending';
                        el.innerHTML = '<span class="material-icons" style="font-size:1rem;">touch_app</span> Select File';
                    });
                    document.querySelectorAll('.upload-box').forEach(box => {
                        box.style.borderColor = '#ccc';
                        box.style.background = '#fafafa';
                    });

                    // 4. Redirect
                    navigateTo('admin-dashboard');
                } else { 
                    showCustomAlert("Database Error", result.message, "error"); 
                }
            } catch (err) { 
                document.getElementById('admLoader').style.display = 'none'; 
                showCustomAlert("Network Error", "Data could not be sent.", "error"); 
            }
        }

        async function handleReceiptDownload(e) {
            e.preventDefault(); if(!checkAuth()) return;
            const searchClass = document.getElementById('searchClass').value; const searchId = document.getElementById('searchId').value;
            document.getElementById('searchLoader').style.display = 'block';
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action: 'get_student', token: sessionStorage.getItem('authToken'), className: searchClass, studentId: searchId }) });
                const result = await response.json();
                document.getElementById('searchLoader').style.display = 'none';
                if (result.status === 'success') {
                    generatePDFReceipt(result.data, searchId); 
                    showCustomAlert("Success", "Receipt Found & Downloaded Successfully!", "success"); 
                    e.target.reset(); 
                } else { 
                    showCustomAlert("Not Found", result.message, "error"); 
                }
            } catch (err) { 
                document.getElementById('searchLoader').style.display = 'none'; 
                showCustomAlert("Network Error", "Please try again.", "error"); 
            }
        }



        function generatePDFReceipt(data, id) {
            // 1. Populate Text Data
            document.getElementById('print-id').innerText = id;
            document.getElementById('print-date').innerText = new Date().toLocaleDateString('en-GB');
            document.getElementById('print-name').innerText = (data.studentName || data.name).toUpperCase();
            document.getElementById('print-class').innerText = (data.className).toUpperCase();
            let rawDob = data.dob || "";
            let formattedDob = rawDob;
            if (rawDob.includes("-")) {
                let parts = rawDob.split("T")[0].split("-");
                if (parts.length === 3) {
                    // Agar format YYYY-MM-DD hai, toh usko DD/MM/YYYY bana do
                    formattedDob = `${parts[2]}/${parts[1]}/${parts[0]}`;
                }
            }
            document.getElementById('print-dob').innerText = formattedDob;
            document.getElementById('print-mobile').innerText = data.mobile;
            document.getElementById('print-father').innerText = (data.fatherName).toUpperCase();
            document.getElementById('print-mother').innerText = (data.motherName).toUpperCase();
            
            document.getElementById('print-adFee').innerText = data.admissionFee;
            document.getElementById('print-bkFee').innerText = data.bookFee;
            document.getElementById('print-cpFee').innerText = data.computerFee;
            document.getElementById('print-otFee').innerText = data.otherFee;
            document.getElementById('print-totalFee').innerText = data.totalFee;
            document.getElementById('print-paidFee').innerText = data.paidFee;

            // 2. Handle the Student Passport Photo dynamically (100% WORKING LOGIC)
            const photoEl = document.getElementById('print-photo');
            const placeholderEl = document.getElementById('print-photo-placeholder');
            const photoInput = document.querySelector('#box-urlPhoto input[type="file"]');
            
            // PRIORITY 1: New Admission (Immediate Print se pehle local file show karo - Super Fast)
            if (photoInput && photoInput.files && photoInput.files[0]) {
                photoEl.src = URL.createObjectURL(photoInput.files[0]);
                photoEl.style.display = 'block';
                placeholderEl.style.display = 'none';
            } 
            // PRIORITY 2: Old Receipt Download (Database se Drive link fetch karo)
            else if (data.urlPhoto && data.urlPhoto.trim() !== "") {
                let match = data.urlPhoto.match(/[-\w]{25,}/);
                if (match) {
                    // Google Drive ka secure thumbnail API use kiya hai taaki block na ho
                    photoEl.src = "https://drive.google.com/thumbnail?id=" + match[0] + "&sz=w400";
                    photoEl.style.display = 'block';
                    placeholderEl.style.display = 'none';
                }
            } 
            // FALLBACK: Agar photo nahi hai
            else {
                photoEl.style.display = 'none';
                placeholderEl.style.display = 'flex';
            }

            // 3. Trigger High-Quality Native Print
            setTimeout(() => {
                window.print();
            }, 800); // 800ms ka delay diya hai taaki HD photo properly render ho jaye print se pehle
        }

        window.onload = () => {
            updateNavUI();
            
            // 👇 NAYA SEO BROWSER BACK BUTTON FIX 👇
            const hashPage = window.location.hash.substring(1); 
            const savedPage = hashPage || sessionStorage.getItem('currentPage') || 'home';
            
            const privatePages = ['admin-dashboard', 'admission-form-view', 'receipt-download-view', 'database-records-view', 'monthly-fee-view', 'staff-management-menu', 'staff-enrollment-view', 'staff-records-view'];
            if (privatePages.includes(savedPage) && !checkAuth()) { navigateTo('home'); } else { navigateTo(savedPage); }
        };

        // 👇 BROWSER BACK BUTTON EVENT LISTENER 👇
        window.addEventListener('hashchange', () => {
            const hashPage = window.location.hash.substring(1) || 'home';
            if (sessionStorage.getItem('currentPage') !== hashPage) {
                navigateTo(hashPage);
            }
        });

        async function handleFetchRecords(e) {
            e.preventDefault(); if(!checkAuth()) return;
            const viewClass = document.getElementById('viewClass').value;
            document.getElementById('dbLoader').style.display = 'block'; document.getElementById('table-container').style.display = 'none';
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action: 'get_all_students', token: sessionStorage.getItem('authToken'), className: viewClass }) });
                const result = await response.json();
                document.getElementById('dbLoader').style.display = 'none';
                if (result.status === 'success') {
                    const tbody = document.getElementById('studentTableBody'); tbody.innerHTML = '';
                    if (result.data.length === 0) { tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No students found in this class.</td></tr>'; } 
                    else {
                        result.data.forEach(student => {
                            let statusHtml = "";
                            if (student.remainingDue < 0) { statusHtml = `<span class="status-badge" style="background:#d4edda; color:#155724;">Advance: Rs. ${Math.abs(student.remainingDue)}</span>`; } 
                            else if (student.remainingDue === 0) { statusHtml = `<span class="status-badge status-paid">Clear</span>`; } 
                            else { statusHtml = `<span class="status-badge status-due">Due: Rs. ${student.remainingDue}</span>`; }
                            const row = `<tr><td>${student.date}</td><td><strong>${student.id}</strong></td><td>${student.name}</td><td>${student.mobile}</td><td style="font-weight:bold; color:var(--primary-color);">Rs. ${student.totalFeeTillNow}</td><td style="font-weight:bold; color:green;">Rs. ${student.paidFee}</td><td>${statusHtml}</td></tr>`;
                            tbody.innerHTML += row;
                        });
                    }
                    document.getElementById('table-container').style.display = 'block';
                } else { 
                    showCustomAlert("Notice", result.message, "info"); 
                }
            } catch (err) { 
                document.getElementById('dbLoader').style.display = 'none'; 
                showCustomAlert("Network Error", "Please try again.", "error"); 
            }
        }

        let currentStudentData = null;

        async function handleFeeSearch(e) {
            e.preventDefault(); if(!checkAuth()) return;
            const className = document.getElementById('feeClass').value; const studentId = document.getElementById('feeStudentId').value;
            document.getElementById('feeLoader').style.display = 'block'; document.getElementById('receiptPreview').style.display = 'none';
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action: 'get_fee_details', token: sessionStorage.getItem('authToken'), className: className, studentId: studentId }) });
                const result = await response.json();
                document.getElementById('feeLoader').style.display = 'none';
                if (result.status === 'success') {
                    currentStudentData = result.data; currentStudentData.studentId = studentId; currentStudentData.className = className;
                    document.getElementById('prevName').innerText = result.data.name; document.getElementById('prevParent').innerText = result.data.fatherName; document.getElementById('prevClassId').innerText = className + " | ID: " + studentId;

                    let remainingPaid = parseFloat(result.data.totalPaidSoFar) || 0; let admTotal = parseFloat(result.data.admissionTotal) || 0;
                    let admDue = admTotal - remainingPaid;
                    if (admDue < 0) { remainingPaid = Math.abs(admDue); admDue = 0; } else { remainingPaid = 0; }
                    document.getElementById('prevAdTotal').innerText = "Rs. " + admDue;
                    
                    let breakdownHtml = "";
                    result.data.breakdown.forEach(b => {
                        let monthAmount = parseFloat(b.amount); let monthDue = monthAmount - remainingPaid;
                        if (monthDue < 0) { remainingPaid = Math.abs(monthDue); monthDue = 0; } else { remainingPaid = 0; }
                        breakdownHtml += `<div class="preview-row"><span>${b.month} Due Fee:</span> <strong>Rs. ${monthDue}</strong></div>`;
                    });
                    document.getElementById('prevMonthsBreakdown').innerHTML = breakdownHtml;

                    let totalRemaining = parseFloat(result.data.currentRemainingDue) || 0; let totalDueEl = document.getElementById('prevTotalDue');
                    if (totalRemaining < 0) { totalDueEl.innerText = "Advance: Rs. " + Math.abs(totalRemaining); totalDueEl.style.color = "green"; } 
                    else { totalDueEl.innerText = "Rs. " + totalRemaining; totalDueEl.style.color = "red"; }
                    
                    document.getElementById('feeRowIndex').value = result.data.rowIndex; document.getElementById('feeAmountReceived').value = '';
                    
                    let initialIndexed = parseFloat(result.data.currentRemainingDue) || 0;
                    let indexedEl = document.getElementById('prevIndexedDue'); let labelEl = indexedEl.previousElementSibling;
                    
                    if (initialIndexed < 0) { labelEl.innerText = "Current Advance Balance:"; labelEl.style.color = "green"; indexedEl.innerText = "Rs. " + Math.abs(initialIndexed); indexedEl.style.color = "green"; } 
                    else { labelEl.innerText = "Automatic Total Due Fee Indexed:"; labelEl.style.color = "var(--primary-color)"; indexedEl.innerText = "Rs. " + initialIndexed; indexedEl.style.color = "var(--primary-color)"; }
                    document.getElementById('receiptPreview').style.display = 'block'; 
                } else { 
                    showCustomAlert("Not Found", result.message, "error"); 
                }
            } catch (err) { 
                document.getElementById('feeLoader').style.display = 'none'; 
                showCustomAlert("Network Error", "Could not fetch details.", "error"); 
            }
        }

        function calculateIndexedDue() {
            const received = parseFloat(document.getElementById('feeAmountReceived').value) || 0;
            const totalDue = parseFloat(currentStudentData.currentRemainingDue) || 0;
            let indexed = totalDue - received;
            let indexedEl = document.getElementById('prevIndexedDue'); let labelEl = indexedEl.previousElementSibling; 
            
            if (indexed < 0) {
                labelEl.innerText = "New Advance Balance:"; labelEl.style.color = "green";
                indexedEl.innerText = "Rs. " + Math.abs(indexed); indexedEl.style.color = "green";
            } else {
                labelEl.innerText = "Automatic Total Due Fee Indexed:"; labelEl.style.color = "var(--primary-color)";
                indexedEl.innerText = "Rs. " + indexed; indexedEl.style.color = "var(--primary-color)";
            }
        }

        async function processFeePayment(e) {
            e.preventDefault(); if(!checkAuth() || !currentStudentData) return;
            const amountPaid = document.getElementById('feeAmountReceived').value;
            document.getElementById('gpayOverlay').style.display = 'flex'; 
            try {
                const response = await fetch(APPS_SCRIPT_URL, { 
                    method: 'POST', 
                    body: JSON.stringify({ 
                        action: 'pay_fee', 
                        token: sessionStorage.getItem('authToken'), 
                        className: currentStudentData.className, 
                        studentId: currentStudentData.studentId, 
                        amountPaid: amountPaid 
                    }) 
                });
                const result = await response.json();
                if (result.status === 'success') {
                    setTimeout(() => { 
                        generateMonthlyFeePDF(currentStudentData, amountPaid, result.totalPaidNow); 
                        document.getElementById('gpayOverlay').style.display = 'none'; 
                        document.getElementById('receiptPreview').style.display = 'none'; 
                        document.getElementById('feeAmountReceived').value = ''; 
                    }, 2500); 
                } else {
                    document.getElementById('gpayOverlay').style.display = 'none';
                    showCustomAlert("Error", result.message, "error");
                }
            } catch (err) { 
                document.getElementById('gpayOverlay').style.display = 'none'; 
                showCustomAlert("Payment Failed", "Network Error.", "error"); 
            }
        }

        function generateMonthlyFeePDF(data, amountPaid, newTotalPaid) {
            const doc = new window.jspdf.jsPDF();
            doc.setFontSize(24); doc.setTextColor(12, 59, 94); doc.text("LOKDEA", 105, 20, null, null, "center"); 
            doc.setFontSize(10); doc.setTextColor(100); doc.text("Santi Chowk (Sirajuli), Sonitpur (Assm) - 17", 105, 28, null, null, "center"); doc.setDrawColor(12, 59, 94); doc.setLineWidth(0.5); doc.line(14, 35, 196, 35);
            doc.setFontSize(16); doc.setTextColor(0); doc.setFont("helvetica", "bold"); doc.text("MONTHLY FEE RECEIPT", 105, 45, null, null, "center");
            doc.setFontSize(11); doc.setFont("helvetica", "normal"); doc.text(`Date: ${new Date().toLocaleDateString('en-GB')}`, 14, 55); doc.setFont("helvetica", "bold"); doc.text(`Student ID: ${data.studentId}`, 140, 55);
            doc.autoTable({ startY: 60, theme: 'grid', headStyles: { fillColor: [12, 59, 94] }, head: [['Section A - Student Details', '']], body: [ ['Student Name:', data.name], ["Parents Name:", data.fatherName], ['Class & Student ID:', `${data.className} | ID: ${data.studentId}`] ] });

            let remainingPaidPDF = parseFloat(data.totalPaidSoFar) || 0; let admTotalPDF = parseFloat(data.admissionTotal) || 0;
            let admDuePDF = admTotalPDF - remainingPaidPDF;
            if (admDuePDF < 0) { remainingPaidPDF = Math.abs(admDuePDF); admDuePDF = 0; } else { remainingPaidPDF = 0; }
            let feeBody = [['Admission Due Fee', `Rs. ${admDuePDF}`]];
            
            data.breakdown.forEach(b => {
                let monthAmount = parseFloat(b.amount); let monthDuePDF = monthAmount - remainingPaidPDF;
                if (monthDuePDF < 0) { remainingPaidPDF = Math.abs(monthDuePDF); monthDuePDF = 0; } else { remainingPaidPDF = 0; }
                feeBody.push([`${b.month} Due Fee`, `Rs. ${monthDuePDF}`]);
            });

            let currentRemPDF = parseFloat(data.currentRemainingDue) || 0;
            if (currentRemPDF < 0) { feeBody.push([{content: 'Previous Advance Balance', styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}, {content: `Rs. ${Math.abs(currentRemPDF)}`, styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}]); } 
            else { feeBody.push([{content: 'Total Due Fee', styles: {fontStyle: 'bold'}}, {content: `Rs. ${currentRemPDF}`, styles: {fontStyle: 'bold'}}]); }
            
            feeBody.push([{content: 'Total Amount Received Today', styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}, {content: `Rs. ${amountPaid}`, styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}]);
            
            let indexedDuePDF = currentRemPDF - parseFloat(amountPaid);
            if(indexedDuePDF < 0) { feeBody.push([{content: 'New Advance Balance', styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}, {content: `Rs. ${Math.abs(indexedDuePDF)}`, styles: {fontStyle: 'bold', textColor: [0, 128, 0]}}]); } 
            else { feeBody.push([{content: 'Automatic Total Due Fee Indexed', styles: {fontStyle: 'bold', textColor: [200, 0, 0]}}, {content: `Rs. ${indexedDuePDF}`, styles: {fontStyle: 'bold', textColor: [200, 0, 0]}}]);  }

            doc.autoTable({ startY: doc.lastAutoTable.finalY + 10, theme: 'grid', headStyles: { fillColor: [12, 59, 94] }, head: [['Section B - Fee Structure', 'Amount']], body: feeBody });
            const finalY = doc.lastAutoTable.finalY + 30; doc.setFont("helvetica", "normal"); doc.text("_______________________", 20, finalY); doc.text("Parents Signature", 20, finalY + 5); doc.text("_______________________", 140, finalY); doc.text("Authorized Signature", 145, finalY + 5); 
            doc.save(`Fee_Receipt_${data.studentId}_${new Date().getTime()}.pdf`);
        }

        const counters = document.querySelectorAll('.counter'); const speed = 100;
        const animateCounters = () => {
            counters.forEach(counter => {
                const updateCount = () => {
                    const target = +counter.getAttribute('data-target'); const count = +counter.innerText; const inc = target / speed;
                    if (count < target) { counter.innerText = Math.ceil(count + inc); setTimeout(updateCount, 30); } else { counter.innerText = target; }
                };
                updateCount();
            });
        };
        const statsSection = document.querySelector('.stats-section');
        if(statsSection) { const observer = new IntersectionObserver((entries) => { if(entries[0].isIntersecting) { animateCounters(); observer.disconnect(); } }, { threshold: 0.5 }); observer.observe(statsSection); }

        async function handleStaffEnrollment(e) {
            e.preventDefault();
            if(!checkAuth()) return;
            
            const loader = document.getElementById('staffLoader');
            if(loader) loader.style.display = 'block';
            
            const payload = {
                action: 'add_staff', 
                token: sessionStorage.getItem('authToken'),
                staffName: document.getElementById('staffName').value,
                staffPhone: document.getElementById('staffPhone').value,
                staffPass: document.getElementById('staffPass').value,
                staffRole: document.getElementById('staffRole').value,
                staffSalary: document.getElementById('staffSalary').value
            };
            
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
                const result = await response.json();
                
                if(loader) loader.style.display = 'none';
                
                if (result.status === 'success') {
                    showCustomAlert("Staff Registered Successfully!", "Generated Teacher ID: " + result.newStaffId, "success");
                    e.target.reset(); 
                    navigateTo('staff-management-menu');
                } else { 
                    showCustomAlert("Database Error", result.message, "error"); 
                }
            } catch (err) { 
                if(loader) loader.style.display = 'none'; 
                showCustomAlert("Network Error", "Data could not be sent. Check your connection.", "error"); 
            }
        }

        async function fetchStaffRecords() {
            if(!checkAuth()) return;
            
            document.getElementById('staffListLoader').style.display = 'block';
            document.getElementById('staffTableContainer').style.display = 'none';
            
            const payload = {
                action: 'get_all_staff', 
                token: sessionStorage.getItem('authToken')
            };
            
            try {
                const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
                const result = await response.json();
                
                document.getElementById('staffListLoader').style.display = 'none';
                
                if (result.status === 'success') {
                    const tbody = document.getElementById('staffTableBody');
                    tbody.innerHTML = '';
                    
                    if (result.data.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No staff records found. Please add a staff member first.</td></tr>';
                    } else {
                        result.data.forEach(staff => {
                            const row = `<tr>
                                <td><strong>${staff.id}</strong></td>
                                <td>${staff.name}</td>
                                <td>${staff.phone}</td>
                                <td style="color:#e74c3c; font-family:monospace; font-weight:bold;">${staff.password}</td>
                                <td><span class="status-badge" style="background:#e3f2fd; color:#0d47a1;">${staff.post}</span></td>
                                <td style="font-weight:bold; color:green;">₹ ${staff.salary}</td>
                                <td style="text-align:center;">
                                    <button onclick="removeStaff('${staff.id}', '${staff.name}')" style="background: #ffebee; color: #d32f2f; border: 1px solid #ffcdd2; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; transition: 0.2s;">
                                        <span class="material-icons" style="font-size: 1rem; vertical-align: middle;">delete</span> Remove
                                    </button>
                                </td>
                            </tr>`;
                            tbody.innerHTML += row;
                        });
                    }
                    document.getElementById('staffTableContainer').style.display = 'block';
                } else { 
                    showCustomAlert("Database Error", result.message, "error"); 
                }
            } catch (err) { 
                document.getElementById('staffListLoader').style.display = 'none';
                showCustomAlert("Network Error", "Could not fetch staff records.", "error"); 
            }
        }

        // ==========================================
        // ADMIN: REMOVE STAFF MEMBER
        // ==========================================
        function removeStaff(staffId, staffName) {
            if(!checkAuth()) return;
            
            showCustomConfirm(
                "Remove Staff Member?", 
                `Are you sure you want to permanently delete the record of ${staffName} (ID: ${staffId})?\n\nThey will immediately lose access to the Staff Portal App. This cannot be undone.`, 
                async () => {
                    document.getElementById('staffListLoader').style.display = 'block';
                    document.getElementById('staffTableContainer').style.display = 'none';

                    const payload = {
                        action: 'remove_staff',
                        token: sessionStorage.getItem('authToken'),
                        staffId: staffId
                    };

                    try {
                        const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
                        const result = await response.json();
                        
                        if (result.status === 'success') {
                            showCustomAlert("Deleted Successfully!", result.message, "success");
                            fetchStaffRecords(); 
                        } else { 
                            showCustomAlert("Database Error", result.message, "error");
                            document.getElementById('staffListLoader').style.display = 'none';
                            document.getElementById('staffTableContainer').style.display = 'block';
                        }
                    } catch (err) { 
                        showCustomAlert("Network Error", "Could not connect to the server.", "error"); 
                        document.getElementById('staffListLoader').style.display = 'none';
                        document.getElementById('staffTableContainer').style.display = 'block';
                    }
                }
            );
        }

        // ==========================================
        // ADMIN: DECLARE SCHOOL OFF (BULK PRESENT)
        // ==========================================
        function declareSchoolOff(e) {
            if(!checkAuth()) return;
            
            const btn = e.currentTarget; 
            
            showCustomConfirm(
                "Declare School Off?", 
                "Are you sure you want to mark today as a holiday?\n\nAll teachers who haven't scanned their QR yet will automatically be marked 'Present' (Reason: School Off).", 
                async () => {
                    const originalText = btn.innerHTML;
                    btn.innerHTML = `<span class="material-icons" style="vertical-align: middle; animation: spin 1s linear infinite;">hourglass_top</span> Processing...`;
                    btn.style.pointerEvents = 'none';

                    const payload = {
                        action: 'admin_school_off',
                        token: sessionStorage.getItem('authToken') 
                    };

                    try {
                        const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) });
                        const result = await response.json();
                        
                        btn.innerHTML = originalText;
                        btn.style.pointerEvents = 'auto';

                        if (result.status === 'success') {
                            showCustomAlert("Action Completed!", result.message, "success");
                        } else { 
                            showCustomAlert("Database Error", result.message, "error"); 
                        }
                    } catch (err) { 
                        btn.innerHTML = originalText;
                        btn.style.pointerEvents = 'auto';
                        showCustomAlert("Network Error", "Could not connect to the secure server. Check your connection.", "error"); 
                    }
                }
            );
        }

    // ==========================================
    // ADMIN: MODAL CONTROLS & DYNAMIC QR LOGIC
    // ==========================================
    function openQrModal() {
        const overlay = document.getElementById('qrModalOverlay');
        const modalBox = document.getElementById('qrModalBox');
        
        overlay.style.display = 'flex';
        generateAttendanceQR();
        

        setTimeout(() => {
            overlay.style.opacity = '1';
            modalBox.style.transform = 'translateY(0)';
        }, 10);
    }

    function closeQrModal() {
        const overlay = document.getElementById('qrModalOverlay');
        const modalBox = document.getElementById('qrModalBox');
        
        overlay.style.opacity = '0';
        modalBox.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 300);
    }

    function generateAttendanceQR() {
        document.getElementById('qrImage').style.display = 'none';
        document.getElementById('qrLoader').style.display = 'block';

        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const yyyy = today.getFullYear();
        const dynamicDateString = `${dd}_${mm}_${yyyy}`;
        
        document.getElementById('qrDateText').innerText = `Valid strictly for ${dd}/${mm}/${yyyy}`;
        
        const secretData = "SA_KHAN_QR_" + dynamicDateString;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(secretData)}&color=0c3b5e&bgcolor=ffffff`;
        
        const imgElement = document.getElementById('qrImage');
        
        imgElement.onload = function() {
            document.getElementById('qrLoader').style.display = 'none';
            imgElement.style.display = 'block';
        };
        imgElement.src = qrUrl;
    }

    function printQR() {
        const qrSrc = document.getElementById('qrImage').src;
        const dateText = document.getElementById('qrDateText').innerText;
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <html>
            <head>
                <title>Print - Daily Attendance QR</title>
                <style>
                    body { text-align: center; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding-top: 40px; }
                    .qr-box { border: 4px dashed #0c3b5e; padding: 30px; display: inline-block; border-radius: 20px; }
                    h1 { margin-bottom: 5px; color: #111; font-size: 32px; text-transform: uppercase; letter-spacing: 1px; }
                    h3 { margin-top: 0; color: #555; font-size: 20px; font-weight: 500; }
                    img { width: 350px; height: 350px; margin: 25px 0; border: 2px solid #eee; border-radius: 10px; }
                    p.scan-text { font-weight: bold; font-size: 20px; color: #333; margin-bottom: 5px; }
                    p.date-text { color: #e74c3c; font-size: 16px; font-weight: 600; background: #fdf0ed; display: inline-block; padding: 5px 15px; border-radius: 20px; }
                </style>
            </head>
            <body>
                <div class="qr-box">
                    <h1>LOKDEA</h1>
                    <h3>Staff Attendance System</h3>
                    <img src="${qrSrc}" alt="QR Code">
                    <p class="scan-text">Scan using Staff Portal App</p>
                    <p class="date-text">${dateText}</p>
                </div>
                <script>
                    setTimeout(() => { window.print(); window.close(); }, 800);
                <\/script>
            </body>
            </html>
        `);
    }

        // 1. Right-Click (Context Menu) Disable
        document.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            showCustomAlert("Security Notice", "Right-click is disabled on this portal for security reasons.", "info");
        });

        // 2. Keyboard Shortcuts Disable (F12, Ctrl+U, Ctrl+Shift+I/J, Ctrl+S)
        document.addEventListener('keydown', function(e) {
            // Block F12
            if (e.key === 'F12' || e.keyCode === 123) {
                e.preventDefault();
            }
            // Block Ctrl+U (View Source)
            if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
                e.preventDefault();
            }
            // Block Ctrl+S (Save Page)
            if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
                e.preventDefault();
            }
            // Block Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C (Inspect Element)
            if (e.ctrlKey && e.shiftKey && (e.key === 'i' || e.key === 'I' || e.key === 'j' || e.key === 'J' || e.key === 'c' || e.key === 'C')) {
                e.preventDefault();
            }
        });

        // 3. Dragging Images Disable (Taki koi image utha ke na le jaye)
        document.addEventListener('dragstart', function(e) {
            if (e.target.nodeName.toUpperCase() === "IMG") {
                e.preventDefault();
            }
});