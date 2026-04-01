// Basic Implementation of Dijkstra's Algorithm for routing

exports.computeShortestPath = (graph, startNode, targetNode) => {
    let distances = {};
    let prev = {};
    let pq = new Set();

    // Initialize distances
    for (let node in graph) {
        if (node === startNode) {
            distances[node] = 0;
            pq.add(node);
        } else {
            distances[node] = Infinity;
            pq.add(node);
        }
        prev[node] = null;
    }

    // Process nodes
    while (pq.size > 0) {
        let minDistanceNode = [...pq].reduce((a, b) => distances[a] < distances[b] ? a : b);

        // Target reached
        if (minDistanceNode === targetNode && distances[minDistanceNode] !== Infinity) break;

        pq.delete(minDistanceNode);

        for (let neighbor in graph[minDistanceNode]) {
            let distance = graph[minDistanceNode][neighbor];
            let alt = distances[minDistanceNode] + distance;

            if (alt < distances[neighbor]) {
                distances[neighbor] = alt;
                prev[neighbor] = minDistanceNode;
                pq.add(neighbor);
            }
        }
    }

    // Reconstruct path
    let path = [];
    let curr = targetNode;
    while (curr) {
        path.unshift(curr);
        curr = prev[curr];
    }

    // Return formatted result
    return {
        path: path.length > 1 || startNode === targetNode ? path : [],
        distance: distances[targetNode] !== Infinity ? distances[targetNode] : 0
    };
};
