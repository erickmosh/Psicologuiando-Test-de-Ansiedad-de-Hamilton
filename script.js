document.getElementById('submit-btn').addEventListener('click', function () {
    const form = document.getElementById('hamilton-test');
    const formData = new FormData(form);

    // Obtener el nombre del usuario
    const userName = document.getElementById('user-name').value.trim();
    if (!userName) {
        alert('⚠️ Por favor, introduce tu nombre y apellidos antes de continuar.');
        return;
    }

    let score = 0;
    let answers = [];
    let allQuestionsAnswered = true;

    // Validar que todas las preguntas (1 a 14) estén respondidas
    for (let i = 1; i <= 14; i++) {
        const answer = formData.get(`q${i}`);
        if (!answer) {
            allQuestionsAnswered = false;
            break;
        }
        const numericAnswer = parseInt(answer);
        score += numericAnswer;
        
        // Mapeo de valor numérico a texto legible
        let answerText = '';
        switch (numericAnswer) {
            case 0: answerText = 'Ausente'; break;
            case 1: answerText = 'Intensidad Ligera'; break;
            case 2: answerText = 'Intensidad Moderada'; break;
            case 3: answerText = 'Intensidad Elevada'; break;
            case 4: answerText = 'Intensidad Máxima (invalidante)'; break;
            default: answerText = 'Desconocido';
        }
        answers.push(`Pregunta ${i}: ${answerText}`);
    }

    if (!allQuestionsAnswered) {
        alert('❌ Por favor, responde TODAS las preguntas del test de ansiedad.');
        return;
    }

    // Interpretación según puntuación total
    let interpretacion = '';
    if (score <= 14) interpretacion = 'Ansiedad leve o sin significación clínica.';
    else if (score <= 21) interpretacion = 'Ansiedad mínima a moderada. Puede beneficiarse de seguimiento.';
    else if (score <= 29) interpretacion = 'Ansiedad moderada a severa. Se recomienda intervención profesional.';
    else interpretacion = 'Ansiedad severa o muy grave. Se sugiere evaluación psicológica completa.';

    // Obtener la fecha y hora actual
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString('es-ES')} ${now.toLocaleTimeString('es-ES')}`;

    // Generar PDF con jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Configuración tipográfica y colores
    doc.setFillColor(45, 95, 85);
    doc.rect(0, 0, 210, 25, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text('TEST ANSIEDAD DE HAMILTON', 105, 16, { align: 'center' });
    
    doc.setTextColor(40, 60, 55);
    doc.setFontSize(11);
    doc.text(`Paciente: ${userName}`, 14, 40);
    doc.text(`Fecha y hora: ${formattedDate}`, 14, 50);
    doc.text(`Puntuación total (rango 0-56): ${score} puntos`, 14, 65);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 70, 40);
    doc.text(`Interpretación: ${interpretacion}`, 14, 80);
    
    // Línea divisoria
    doc.line(14, 88, 196, 88);
    doc.setFontSize(12);
    doc.setTextColor(31, 85, 73);
    doc.text('Detalle de respuestas:', 14, 98);
    
    let yOffset = 110;
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    answers.forEach((answer, idx) => {
        if (yOffset > 270) {
            doc.addPage();
            yOffset = 20;
        }
        doc.text(`${answer}`, 14, yOffset);
        yOffset += 8;
    });
    
    // Agregar sello y nota final
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Escala de Hamilton para Ansiedad (Hamilton, 1959) - Uso clínico orientativo.', 14, 285);
    doc.text('Psicologuiando RD - psicologuiandord@gmail.com', 14, 293);
    
    // Guardar PDF como blob
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    
    // Eliminar botones previos si existen (para evitar duplicados)
    const existingButtons = document.querySelectorAll('.dynamic-buttons');
    existingButtons.forEach(btn => btn.remove());
    
    // Crear contenedor para botones dinámicos
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'dynamic-buttons';
    
    // Botón Descargar PDF
    const downloadButton = document.createElement('button');
    downloadButton.textContent = '📄 Descargar PDF de Resultados';
    downloadButton.className = 'btn-pdf';
    
    // Botón Enviar por Correo Electrónico
    const emailButton = document.createElement('button');
    emailButton.textContent = '✉️ Enviar por Correo Electrónico';
    emailButton.className = 'btn-email';
    
    buttonContainer.appendChild(downloadButton);
    buttonContainer.appendChild(emailButton);
    
    // Insertar los botones después del botón de enviar original
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.parentNode.insertBefore(buttonContainer, submitBtn.nextSibling);
    
    // Funcionalidad del botón Descargar
    downloadButton.addEventListener('click', () => {
        const downloadLink = document.createElement('a');
        downloadLink.href = pdfUrl;
        downloadLink.download = `Resultados_Hamilton_${userName.replace(/\s/g, '_')}.pdf`;
        downloadLink.click();
        alert('✅ PDF descargado correctamente. Revisa tu carpeta de descargas.');
    });
    
    // Funcionalidad del botón Enviar por Correo (abre mailto con instrucciones claras)
    emailButton.addEventListener('click', () => {
        const emailSubject = encodeURIComponent(`Resultados Test Hamilton - ${userName}`);
        const emailBody = encodeURIComponent(
            `Estimado equipo de Psicologuiando RD,\n\n` +
            `Adjunto encontrará los resultados del Test de Ansiedad de Hamilton.\n\n` +
            `Nombre del paciente: ${userName}\n` +
            `Fecha de evaluación: ${formattedDate}\n` +
            `Puntuación total: ${score} / 56\n` +
            `Interpretación: ${interpretacion}\n\n` +
            `El archivo PDF ha sido generado y descargado. Por favor, adjúntelo manualmente a este correo y envíelo a psicologuiandord@gmail.com para su análisis.\n\n` +
            `Gracias por utilizar nuestros servicios.\n\n--\nSistema Psicologuiando RD`
        );
        
        const mailtoLink = `mailto:psicologuiandord@gmail.com?subject=${emailSubject}&body=${emailBody}`;
        window.location.href = mailtoLink;
        
        alert('📧 Se abrirá tu cliente de correo. Adjunta manualmente el PDF descargado y envíalo a psicologuiandord@gmail.com.\n\n¡Gracias por completar el test!');
    });
    
    // Mostrar mensaje de éxito
    alert(`🎉 Test completado correctamente, ${userName}.\nPuntuación total: ${score} puntos.\nInterpretación: ${interpretacion}\n\nYa puedes descargar tu informe en PDF o enviarlo por correo.`);
});