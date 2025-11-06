document.addEventListener('DOMContentLoaded', () => {
    const coachForm = document.getElementById('coachForm');
    const categorySelect = document.getElementById('categorySelect');
    const dynamicFields = document.getElementById('dynamicFields');
    const generateBtn = document.getElementById('generateBtn');
    const clearDraftBtn = document.getElementById('clearDraftBtn');
    const tipsOutput = document.getElementById('tips');

    // Define schemas for different coaching categories
    const schemas = {
        fitness: [
            { id: 'fitnessGoal', label: 'Fitness Goal', type: 'text', placeholder: 'e.g., Lose weight, build muscle', required: true },
            { id: 'currentActivityLevel', label: 'Current Activity Level', type: 'select', options: ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'], required: true },
            { id: 'dietaryRestrictions', label: 'Dietary Restrictions (optional)', type: 'textarea', placeholder: 'e.g., Vegetarian, gluten-free' }
        ],
        nutrition: [
            { id: 'dietGoal', label: 'Nutrition Goal', type: 'text', placeholder: 'e.g., Healthy eating, meal prep', required: true },
            { id: 'foodPreferences', label: 'Food Preferences (optional)', type: 'textarea', placeholder: 'e.g., Vegan, dislikes spicy food' },
            { id: 'allergies', label: 'Allergies (optional)', type: 'text', placeholder: 'e.g., Peanuts, dairy' }
        ],
        career: [
            { id: 'careerGoal', label: 'Career Goal', type: 'text', placeholder: 'e.g., Promotion, career change', required: true },
            { id: 'currentRole', label: 'Current Role (optional)', type: 'text', placeholder: 'e.g., Software Engineer' },
            { id: 'skillsToDevelop', label: 'Skills to Develop', type: 'textarea', placeholder: 'e.g., Leadership, public speaking', required: true }
        ],
        study: [
            { id: 'studyGoal', label: 'Study Goal', type: 'text', placeholder: 'e.g., Ace exams, learn new language', required: true },
            { id: 'subject', label: 'Subject/Course', type: 'text', placeholder: 'e.g., Calculus, History', required: true },
            { id: 'studyHoursPerWeek', label: 'Study Hours per Week', type: 'number', placeholder: 'e.g., 10', required: true, min: 1, max: 100 }
        ],
        wellness: [
            { id: 'wellnessGoal', label: 'Wellness Goal', type: 'text', placeholder: 'e.g., Reduce stress, improve sleep', required: true },
            { id: 'stressors', label: 'Main Stressors (optional)', type: 'textarea', placeholder: 'e.g., Work pressure, financial concerns' },
            { id: 'hobbiesInterests', label: 'Hobbies/Interests (optional)', type: 'textarea', placeholder: 'e.g., Reading, hiking' }
        ]
    };

    // Function to render dynamic form fields based on selected category
    function renderDynamicFields(category) {
        dynamicFields.innerHTML = ''; // Clear previous fields
        if (!category) return;

        const schema = schemas[category];
        if (!schema) return;

        schema.forEach(field => {
            const fieldGroup = document.createElement('div');
            fieldGroup.classList.add('field-group');

            const label = document.createElement('label');
            label.setAttribute('for', field.id);
            label.textContent = field.label;
            if (field.required) {
                label.innerHTML += ' <span aria-hidden="true" style="color: red;">*</span>';
            }
            fieldGroup.appendChild(label);

            let inputElement;
            if (field.type === 'select') {
                inputElement = document.createElement('select');
                field.options.forEach(optionText => {
                    const option = document.createElement('option');
                    option.value = optionText.toLowerCase().replace(/\s/g, '');
                    option.textContent = optionText;
                    inputElement.appendChild(option);
                });
            } else if (field.type === 'textarea') {
                inputElement = document.createElement('textarea');
            } else {
                inputElement = document.createElement('input');
                inputElement.setAttribute('type', field.type);
            }

            inputElement.setAttribute('id', field.id);
            inputElement.setAttribute('name', field.id);
            inputElement.setAttribute('placeholder', field.placeholder || '');
            inputElement.required = field.required || false;

            if (field.min !== undefined) inputElement.setAttribute('min', field.min);
            if (field.max !== undefined) inputElement.setAttribute('max', field.max);

            fieldGroup.appendChild(inputElement);
            dynamicFields.appendChild(fieldGroup);
        });
        loadDraft(); // Load draft after rendering fields
    }

    // Function to save form data to localStorage
    function saveDraft() {
        const formData = {};
        formData.category = categorySelect.value;
        const currentSchema = schemas[formData.category];

        if (currentSchema) {
            currentSchema.forEach(field => {
                const input = document.getElementById(field.id);
                if (input) {
                    formData[field.id] = input.value;
                }
            });
        }
        localStorage.setItem('coachFormDraft', JSON.stringify(formData));
    }

    // Function to load form data from localStorage
    function loadDraft() {
        const draft = localStorage.getItem('coachFormDraft');
        if (draft) {
            const formData = JSON.parse(draft);
            categorySelect.value = formData.category || '';
            renderDynamicFields(formData.category);

            // Populate dynamic fields
            const currentSchema = schemas[formData.category];
            if (currentSchema) {
                currentSchema.forEach(field => {
                    const input = document.getElementById(field.id);
                    if (input && formData[field.id] !== undefined) {
                        input.value = formData[field.id];
                    }
                });
            }
        }
    }

    // Function to clear draft data from localStorage and form
    function clearDraft() {
        localStorage.removeItem('coachFormDraft');
        coachForm.reset();
        dynamicFields.innerHTML = '';
        tipsOutput.innerHTML = '';
    }

    // Client-side validation
    function validateForm() {
        let isValid = true;
        // Validate category select
        if (!categorySelect.value) {
            categorySelect.classList.add('invalid');
            displayErrorMessage(categorySelect, 'Please select a coach type.');
            isValid = false;
        } else {
            categorySelect.classList.remove('invalid');
            removeErrorMessage(categorySelect);
        }

        const currentSchema = schemas[categorySelect.value];
        if (currentSchema) {
            currentSchema.forEach(field => {
                const input = document.getElementById(field.id);
                if (input) {
                    if (field.required && !input.value.trim()) {
                        input.classList.add('invalid');
                        displayErrorMessage(input, `${field.label} is required.`);
                        isValid = false;
                    } else if (field.type === 'number' && input.value && (parseInt(input.value) < field.min || parseInt(input.value) > field.max)) {
                        input.classList.add('invalid');
                        displayErrorMessage(input, `${field.label} must be between ${field.min} and ${field.max}.`);
                        isValid = false;
                    } else {
                        input.classList.remove('invalid');
                        removeErrorMessage(input);
                    }
                }
            });
        }
        return isValid;
    }

    function displayErrorMessage(inputElement, message) {
        let errorElement = inputElement.nextElementSibling;
        if (!errorElement || !errorElement.classList.contains('error-message')) {
            errorElement = document.createElement('div');
            errorElement.classList.add('error-message');
            inputElement.parentNode.insertBefore(errorElement, inputElement.nextSibling);
        }
        errorElement.textContent = message;
        inputElement.setAttribute('aria-invalid', 'true');
        inputElement.setAttribute('aria-describedby', errorElement.id = errorElement.id || `error-${inputElement.id}`);
    }

    function removeErrorMessage(inputElement) {
        const errorElement = inputElement.nextElementSibling;
        if (errorElement && errorElement.classList.contains('error-message')) {
            errorElement.remove();
        }
        inputElement.removeAttribute('aria-invalid');
        inputElement.removeAttribute('aria-describedby');
    }

    // Function to generate tips
    function generateTips(formData) {
        const category = formData.category;
        let tipsContent = `<h2>${category.charAt(0).toUpperCase() + category.slice(1)} Coaching Tips:</h2>`;

        // Add category-specific tips
        tipsContent += generateCategoryTips(category, formData);

        tipsContent += `<p>Remember, consistency is key! Stay motivated and track your progress.</p>`;
        tipsOutput.innerHTML = tipsContent;
    }

    // Helper function for category-specific tips
    function generateCategoryTips(category, formData) {
        let tips = '<ul>';

        const categoryTips = {
            fitness: [
                `Set SMART (Specific, Measurable, Achievable, Relevant, Time-bound) goals for your fitness journey.`,
                (formData) => formData.fitnessGoal ? `Focus on your goal: ${formData.fitnessGoal}. Break it down into smaller, manageable steps.` : '',
                (formData) => formData.currentActivityLevel === 'sedentary' ? `Start with light activities and gradually increase intensity. Even short walks help!` : '',
                (formData) => formData.dietaryRestrictions ? `Consult a nutritionist to tailor your diet around your restrictions: ${formData.dietaryRestrictions}.` : '',
                `Incorporate both cardiovascular and strength training exercises.`
            ],
            nutrition: [
                `Plan your meals in advance to ensure a balanced diet.`,
                (formData) => formData.dietGoal ? `To achieve your goal of ${formData.dietGoal}, focus on whole, unprocessed foods.` : '',
                (formData) => formData.foodPreferences ? `Explore recipes that align with your food preferences: ${formData.foodPreferences}.` : '',
                (formData) => formData.allergies ? `Be extra cautious about ingredients due to allergies: ${formData.allergies}. Always read labels.` : '',
                `Stay hydrated by drinking plenty of water throughout the day.`
            ],
            career: [
                `Identify key skills required for your desired role or promotion.`,
                (formData) => formData.careerGoal ? `For your goal of ${formData.careerGoal}, network with professionals in your target industry.` : '',
                (formData) => formData.currentRole ? `Leverage your experience in ${formData.currentRole} to transition or grow.` : '',
                (formData) => formData.skillsToDevelop ? `Actively work on developing skills like ${formData.skillsToDevelop} through courses or practice.` : '',
                `Seek mentorship from experienced individuals in your field.`
            ],
            study: [
                `Create a consistent study schedule and stick to it.`,
                (formData) => formData.studyGoal ? `To ${formData.studyGoal}, break down complex topics into smaller, digestible parts.` : '',
                (formData) => formData.subject ? `For ${formData.subject}, try different study techniques like active recall or spaced repetition.` : '',
                (formData) => formData.studyHoursPerWeek ? `Ensure your ${formData.studyHoursPerWeek} hours of study per week are focused and free from distractions.` : '',
                `Take regular breaks to avoid burnout and improve retention.`
            ],
            wellness: [
                `Practice mindfulness and meditation to reduce stress.`,
                (formData) => formData.wellnessGoal ? `To ${formData.wellnessGoal}, incorporate relaxation techniques into your daily routine.` : '',
                (formData) => formData.stressors ? `Address your main stressors (${formData.stressors}) by finding healthy coping mechanisms.` : '',
                (formData) => formData.hobbiesInterests ? `Engage in hobbies and interests like ${formData.hobbiesInterests} to boost your mood and well-being.` : '',
                `Prioritize quality sleep and maintain a regular sleep schedule.`
            ]
        };

        const tipsForCategory = categoryTips[category] || [`No specific tips for this category yet, but remember to stay positive and persistent!`];

        tipsForCategory.forEach(tip => {
            if (typeof tip === 'function') {
                const dynamicTip = tip(formData);
                if (dynamicTip) tips += `<li>${dynamicTip}</li>`;
            } else {
                tips += `<li>${tip}</li>`;
            }
        });

        tips += '</ul>';
        return tips;
    }

    // Event Listeners
    categorySelect.addEventListener('change', (event) => {
        renderDynamicFields(event.target.value);
        saveDraft(); // Save draft on category change
    });

    coachForm.addEventListener('input', saveDraft); // Save draft on any input change

    coachForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (validateForm()) {
            const formData = {};
            const currentCategory = categorySelect.value;
            formData.category = currentCategory;
            const currentSchema = schemas[currentCategory];
            if (currentSchema) {
                currentSchema.forEach(field => {
                    const input = document.getElementById(field.id);
                    if (input) {
                        formData[field.id] = input.value;
                    }
                });
            }
            generateTips(formData);
            localStorage.removeItem('coachFormDraft'); // Clear draft after successful submission
        } else {
            tipsOutput.innerHTML = '<p class="error-message">Please correct the errors in the form.</p>';
        }
    });

    clearDraftBtn.addEventListener('click', clearDraft);

    // Initial load
    loadDraft();
});