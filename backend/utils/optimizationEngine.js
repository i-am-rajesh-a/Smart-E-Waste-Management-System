// Optimization engine to filter and score bins

exports.filterAndPrioritizeBins = (allBins, assignedStreets, threshold) => {
    // 1. Filter: Belongs to assigned street && above fill threshold
    let validBins = allBins.filter(bin => {
        return assignedStreets.includes(bin.street) && bin.fillLevel >= threshold;
    });

    // 2. Compute Priority Score
    validBins = validBins.map(bin => {
        // Higher score = higher priority
        // Give 80% weight to fill level, 20% to how fast it is filling
        const score = (bin.fillLevel * 0.8) + (bin.fillRate * 0.2);
        return {
            ...bin,
            priorityScore: score
        };
    });

    // 3. Sort Descending by Priority Score
    validBins.sort((a, b) => b.priorityScore - a.priorityScore);

    return validBins;
};
